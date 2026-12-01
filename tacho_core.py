"""
Logique métier de l'analyseur tachygraphe.
Réutilisée par le script CLI et l'app Streamlit.
"""

import re
import io
from collections import defaultdict
from datetime import date, datetime

import pdfplumber
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT


# ── Constantes métier ──────────────────────────────────────
CODE_CONDUITE          = "00011"
CODE_DISPO             = "00010"
SEUIL_CONDUITE_JOUR    = 9 * 60    # 9h
SEUIL_CONDUITE_SEMAINE = 56 * 60   # 56h

BLEU    = colors.HexColor('#1a3a5c')
ROUGE   = colors.HexColor('#e63946')
GRIS_C  = colors.HexColor('#f0f4f8')
GRIS_T  = colors.HexColor('#777777')
BLANC   = colors.white


# ══════════════════════════════════════════════════════════
#  PARSING
# ══════════════════════════════════════════════════════════

def parse_duration(txt):
    txt = txt.strip()
    h, m = 0, 0
    h_match = re.search(r'(\d+)h', txt)
    m_match = re.search(r'(\d+)mn', txt)
    if h_match:
        h = int(h_match.group(1))
    if m_match:
        m = int(m_match.group(1))
    return h * 60 + m


def extract_info_from_header(text):
    info = {"nom": "", "prenom": "", "carte": "N/A", "debut": "", "fin": ""}

    m = re.search(
        r'^([A-ZÀ-Ý][A-ZÀ-Ý\-\']{1,})\s+ACTIVITES.*?\n\s*([A-ZÀ-Ý][A-ZÀ-Ý\-\']{1,})\s*\n\s*(\d{16})',
        text, re.MULTILINE | re.DOTALL
    )
    if m:
        info["nom"]    = m.group(1)
        info["prenom"] = m.group(2)
        info["carte"]  = m.group(3)
    else:
        c = re.search(r'(\d{16})', text)
        if c:
            info["carte"] = c.group(1)
        n = re.search(r'^([A-ZÀ-Ý][A-ZÀ-Ý\-\' ]{1,})\s+ACTIVITES', text, re.MULTILINE)
        if n:
            info["nom"] = n.group(1).strip()

    p = re.search(r'ACTIVITES\s+(\d{2}/\d{2}/\d{4})\s*[-–]\s*(\d{2}/\d{2}/\d{4})', text)
    if p:
        info["debut"] = p.group(1)
        info["fin"]   = p.group(2)

    if not info["nom"]:
        info["nom"] = "INCONNU"

    return info


def parse_tacho_pdf(pdf_file):
    """pdf_file : chemin OU objet file-like (Streamlit UploadedFile)."""
    LINE_RE = re.compile(
        r'(\d{2}/\d{2}/\d{4})\s+'
        r'\d{2}:\d{2}\s+'
        r'([\dh \t]+mn)\s+'
        r'(0{2}[01]{3})\s+'
        r'\d+'
    )

    par_jour = defaultdict(lambda: {"conduite": 0, "dispo": 0})

    with pdfplumber.open(pdf_file) as pdf:
        full_text = "\n".join((page.extract_text() or "") for page in pdf.pages)

    info = extract_info_from_header(full_text)

    for line in full_text.splitlines():
        m = LINE_RE.search(line)
        if not m:
            continue
        d, duree_txt, code = m.group(1), m.group(2), m.group(3)
        minutes = parse_duration(duree_txt)
        if code == CODE_CONDUITE:
            par_jour[d]["conduite"] += minutes
        elif code == CODE_DISPO:
            par_jour[d]["dispo"] += minutes

    return info, dict(par_jour)


# ══════════════════════════════════════════════════════════
#  CALCULS
# ══════════════════════════════════════════════════════════

def minutes_to_str(minutes):
    h, m = divmod(abs(minutes), 60)
    return f"{h}h{m:02d}"


def to_date(date_str):
    return datetime.strptime(date_str, "%d/%m/%Y").date()


def compute_totals(par_jour):
    total_cond  = sum(v["conduite"] for v in par_jour.values())
    total_dispo = sum(v["dispo"] for v in par_jour.values())
    return total_cond, total_dispo


def group_by_week(par_jour):
    semaines = defaultdict(lambda: {"conduite": 0, "dispo": 0, "jours": 0})
    for d_str, v in par_jour.items():
        iso = to_date(d_str).isocalendar()
        key = (iso[0], iso[1])
        semaines[key]["conduite"] += v["conduite"]
        semaines[key]["dispo"]    += v["dispo"]
        semaines[key]["jours"]    += 1
    return dict(semaines)


def detect_alertes(par_jour):
    return [
        (d, v["conduite"])
        for d, v in par_jour.items()
        if v["conduite"] > SEUIL_CONDUITE_JOUR
    ]


# ══════════════════════════════════════════════════════════
#  EXPORTS
# ══════════════════════════════════════════════════════════

def build_csv_bytes(par_jour):
    import csv
    buf = io.StringIO()
    w = csv.writer(buf, delimiter=";")
    w.writerow(["Date", "Conduite (h)", "Disponibilité (h)", "Total (h)",
                "Conduite (min)", "Dispo (min)"])
    for d in sorted(par_jour.keys(), key=to_date):
        c = par_jour[d]["conduite"]
        disp = par_jour[d]["dispo"]
        w.writerow([d, minutes_to_str(c), minutes_to_str(disp),
                    minutes_to_str(c + disp), c, disp])
    total_c, total_d = compute_totals(par_jour)
    w.writerow([])
    w.writerow(["TOTAL", minutes_to_str(total_c), minutes_to_str(total_d),
                minutes_to_str(total_c + total_d), total_c, total_d])
    return ("﻿" + buf.getvalue()).encode("utf-8")


def _make_style(name, **kwargs):
    base = getSampleStyleSheet()['Normal']
    return ParagraphStyle(name, parent=base, **kwargs)


def build_pdf_bytes(info, par_jour, source_filename="upload.pdf"):
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        rightMargin=2*cm, leftMargin=2*cm,
        topMargin=2*cm,   bottomMargin=2*cm
    )

    s_title   = _make_style('T',  fontSize=16, textColor=BLEU,  spaceAfter=6,  alignment=TA_CENTER, fontName='Helvetica-Bold')
    s_sub     = _make_style('S',  fontSize=10, textColor=GRIS_T, spaceAfter=4, alignment=TA_CENTER)
    s_section = _make_style('SE', fontSize=11, textColor=BLEU,  spaceBefore=12, spaceAfter=6, fontName='Helvetica-Bold')
    s_note    = _make_style('N',  fontSize=8,  textColor=GRIS_T, alignment=TA_CENTER)
    s_alert   = _make_style('A',  fontSize=9,  textColor=ROUGE, alignment=TA_LEFT, fontName='Helvetica-Bold')
    s_hdr     = _make_style('H',  fontSize=9,  textColor=BLANC, alignment=TA_CENTER, fontName='Helvetica-Bold')
    s_cell    = _make_style('C',  fontSize=9,  alignment=TA_CENTER)
    s_cell_b  = _make_style('CB', fontSize=9,  alignment=TA_CENTER, fontName='Helvetica-Bold', textColor=BLEU)
    s_cell_r  = _make_style('CR', fontSize=9,  alignment=TA_CENTER, fontName='Helvetica-Bold', textColor=ROUGE)
    s_lbl     = _make_style('L',  fontSize=10, alignment=TA_LEFT)
    s_val_b   = _make_style('VB', fontSize=10, alignment=TA_CENTER, fontName='Helvetica-Bold', textColor=BLEU)
    s_tot_lbl = _make_style('TL', fontSize=11, alignment=TA_LEFT,   fontName='Helvetica-Bold', textColor=BLANC)
    s_tot_val = _make_style('TV', fontSize=11, alignment=TA_CENTER, fontName='Helvetica-Bold', textColor=BLANC)

    nom_complet = f"{info.get('prenom','')} {info.get('nom','')}".strip()
    periode     = f"{info.get('debut','')} – {info.get('fin','')}".strip(" –")

    story = []
    story.append(Paragraph("RÉCAPITULATIF DES HEURES — TACHYGRAPHE", s_title))
    story.append(Paragraph(f"Chauffeur : {nom_complet}  |  Carte : {info.get('carte', 'N/A')}", s_sub))
    if periode:
        story.append(Paragraph(f"Période : {periode}", s_sub))
    story.append(Spacer(1, 0.4*cm))

    sep = Table([['']], colWidths=[17*cm], rowHeights=[3])
    sep.setStyle(TableStyle([('BACKGROUND', (0,0), (-1,-1), BLEU)]))
    story.append(sep)
    story.append(Spacer(1, 0.4*cm))

    # Détail journalier
    story.append(Paragraph("Détail journalier", s_section))
    header_row = [Paragraph(f"<b>{t}</b>", s_hdr) for t in ["Date", "Conduite", "Disponibilité", "Total journée"]]
    table_data = [header_row]
    for d in sorted(par_jour.keys(), key=to_date):
        c = par_jour[d]["conduite"]
        disp = par_jour[d]["dispo"]
        style_c = s_cell_r if c > SEUIL_CONDUITE_JOUR else s_cell
        table_data.append([
            Paragraph(d, s_cell),
            Paragraph(minutes_to_str(c), style_c),
            Paragraph(minutes_to_str(disp), s_cell),
            Paragraph(f"<b>{minutes_to_str(c + disp)}</b>", s_cell_b),
        ])

    t_jours = Table(table_data, colWidths=[4.5*cm, 4*cm, 4*cm, 4.5*cm], repeatRows=1)
    row_styles = [('BACKGROUND', (0, i), (-1, i), GRIS_C if i % 2 == 1 else BLANC)
                  for i in range(1, len(table_data))]
    t_jours.setStyle(TableStyle([
        ('BACKGROUND',    (0, 0), (-1, 0), BLEU),
        ('GRID',          (0, 0), (-1, -1), 0.5, colors.HexColor('#cccccc')),
        ('TOPPADDING',    (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('ALIGN',         (0, 0), (-1, -1), 'CENTER'),
        ('VALIGN',        (0, 0), (-1, -1), 'MIDDLE'),
    ] + row_styles))
    story.append(t_jours)
    story.append(Spacer(1, 0.5*cm))

    # Alertes
    alertes = detect_alertes(par_jour)
    if alertes:
        story.append(Paragraph("Alertes — journées de conduite &gt; 9h", s_section))
        for d, c in sorted(alertes, key=lambda x: to_date(x[0])):
            story.append(Paragraph(
                f"• {d} : {minutes_to_str(c)} de conduite (dérogation à 10h max 2×/semaine)",
                s_alert
            ))
        story.append(Spacer(1, 0.3*cm))

    # Hebdo
    semaines = group_by_week(par_jour)
    if len(semaines) > 1:
        story.append(Paragraph("Récapitulatif hebdomadaire", s_section))
        sem_header = [Paragraph(f"<b>{t}</b>", s_hdr) for t in ["Semaine", "Jours", "Conduite", "Dispo", "Total"]]
        sem_data = [sem_header]
        for key in sorted(semaines.keys()):
            annee, num = key
            v = semaines[key]
            t = v["conduite"] + v["dispo"]
            style_sc = s_cell_r if v["conduite"] > SEUIL_CONDUITE_SEMAINE else s_cell
            sem_data.append([
                Paragraph(f"S{num:02d} / {annee}",       s_cell),
                Paragraph(str(v["jours"]),               s_cell),
                Paragraph(minutes_to_str(v["conduite"]), style_sc),
                Paragraph(minutes_to_str(v["dispo"]),    s_cell),
                Paragraph(f"<b>{minutes_to_str(t)}</b>", s_cell_b),
            ])
        t_sem = Table(sem_data, colWidths=[4*cm, 2.5*cm, 3.5*cm, 3.5*cm, 3.5*cm], repeatRows=1)
        sem_styles = [('BACKGROUND', (0, i), (-1, i), GRIS_C if i % 2 == 1 else BLANC)
                      for i in range(1, len(sem_data))]
        t_sem.setStyle(TableStyle([
            ('BACKGROUND',    (0, 0), (-1, 0), BLEU),
            ('GRID',          (0, 0), (-1, -1), 0.5, colors.HexColor('#cccccc')),
            ('TOPPADDING',    (0, 0), (-1, -1), 5),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('VALIGN',        (0, 0), (-1, -1), 'MIDDLE'),
        ] + sem_styles))
        story.append(t_sem)
        story.append(Spacer(1, 0.5*cm))

    # Récap global
    story.append(Paragraph("Récapitulatif global", s_section))
    total_cond, total_dispo = compute_totals(par_jour)
    total_tout = total_cond + total_dispo
    recap_data = [
        [Paragraph("<b>Indicateur</b>", s_hdr), Paragraph("<b>Total</b>", s_hdr)],
        [Paragraph("Jours travaillés", s_lbl), Paragraph(f"<b>{len(par_jour)} jours</b>", s_val_b)],
        [Paragraph("Temps de conduite", s_lbl), Paragraph(f"<b>{minutes_to_str(total_cond)}</b>", s_val_b)],
        [Paragraph("Temps de disponibilité", s_lbl), Paragraph(f"<b>{minutes_to_str(total_dispo)}</b>", s_val_b)],
        [Paragraph("<b>TOTAL ACTIVITÉ</b>", s_tot_lbl), Paragraph(f"<b>{minutes_to_str(total_tout)}</b>", s_tot_val)],
    ]
    t_recap = Table(recap_data, colWidths=[9*cm, 8*cm])
    t_recap.setStyle(TableStyle([
        ('BACKGROUND',    (0, 0), (-1, 0), BLEU),
        ('BACKGROUND',    (0, 4), (-1, 4), ROUGE),
        ('BACKGROUND',    (0, 1), (-1, 1), GRIS_C),
        ('BACKGROUND',    (0, 3), (-1, 3), GRIS_C),
        ('GRID',          (0, 0), (-1, -1), 0.5, colors.HexColor('#cccccc')),
        ('TOPPADDING',    (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LEFTPADDING',   (0, 0), (-1, -1), 12),
        ('VALIGN',        (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(KeepTogether(t_recap))
    story.append(Spacer(1, 0.8*cm))

    story.append(sep)
    story.append(Spacer(1, 0.2*cm))
    today = date.today().strftime("%d/%m/%Y")
    story.append(Paragraph(
        f"Document généré le {today} — Source : {source_filename}",
        s_note
    ))

    doc.build(story)
    return buf.getvalue()


def safe_filename_part(s):
    s = re.sub(r'[^\w\-]+', '_', s, flags=re.UNICODE)
    return re.sub(r'_+', '_', s).strip('_')


def build_output_basename(info):
    nom_complet = f"{info.get('prenom','')} {info.get('nom','')}".strip()
    nom_safe    = safe_filename_part(nom_complet) or "chauffeur"
    debut       = info.get('debut', '').replace('/', '')
    fin         = info.get('fin', '').replace('/', '')
    periode     = f"{debut}-{fin}" if debut and fin else (debut or fin or "")
    parts       = ["RECAP", nom_safe]
    if periode:
        parts.append(periode)
    return "_".join(parts)
