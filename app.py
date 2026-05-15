"""
Analyseur Tachygraphe — Web app Streamlit.
"""

import streamlit as st
import pandas as pd

from tacho_core import (
    parse_tacho_pdf,
    compute_totals,
    group_by_week,
    detect_alertes,
    minutes_to_str,
    to_date,
    build_pdf_bytes,
    build_csv_bytes,
    build_output_basename,
    SEUIL_CONDUITE_JOUR,
)


# ══════════════════════════════════════════════════════════
#  CONFIG
# ══════════════════════════════════════════════════════════

st.set_page_config(
    page_title="Analyseur Tachygraphe — STL",
    page_icon="🚚",
    layout="centered",
    initial_sidebar_state="collapsed",
)

# CSS perso pour un rendu plus pro et mobile-friendly
st.markdown("""
<style>
    .main { padding-top: 1rem; }
    h1 { color: #1a3a5c; font-size: 1.6rem; }
    h2 { color: #1a3a5c; font-size: 1.2rem; margin-top: 1.5rem; }
    .stMetric { background: #f0f4f8; padding: 0.8rem; border-radius: 8px; }
    .stDownloadButton button { width: 100%; background: #1a3a5c; color: white; }
    .stDownloadButton button:hover { background: #e63946; }
</style>
""", unsafe_allow_html=True)


# ══════════════════════════════════════════════════════════
#  AUTHENTIFICATION (mot de passe simple)
# ══════════════════════════════════════════════════════════

def check_password():
    """Mot de passe stocké dans st.secrets["app_password"].
    Fallback sur 'stl2026' en local pour les tests."""
    if st.session_state.get("authenticated"):
        return True

    st.title("🚚 Analyseur Tachygraphe — STL")
    st.caption("Accès réservé. Tape le mot de passe pour continuer.")

    pwd = st.text_input("Mot de passe", type="password", key="pwd_input")
    if st.button("Entrer", type="primary"):
        try:
            expected = st.secrets["app_password"]
        except Exception:
            expected = "stl2026"  # fallback local
        if pwd == expected:
            st.session_state.authenticated = True
            st.rerun()
        else:
            st.error("Mot de passe incorrect.")
    return False


if not check_password():
    st.stop()


# ══════════════════════════════════════════════════════════
#  APP PRINCIPALE
# ══════════════════════════════════════════════════════════

st.title("🚚 Analyseur Tachygraphe")
st.caption("Glisse un PDF tachygraphe (export TkeySoft) pour obtenir le récap complet.")

uploaded = st.file_uploader(
    "Choisir un PDF",
    type=["pdf"],
    help="Format attendu : export TkeySoft/Viaposte avec les codes 00010/00011",
)

if not uploaded:
    st.info("⬆️ Sélectionne un PDF tachygraphe pour démarrer l'analyse.")
    st.stop()

# ── Parsing ─────────────────────────────────────────────────
with st.spinner("Analyse du PDF en cours..."):
    try:
        info, par_jour = parse_tacho_pdf(uploaded)
    except Exception as e:
        st.error(f"Impossible de lire le PDF : {e}")
        st.stop()

if not par_jour:
    st.warning("Aucune activité trouvée dans ce PDF. "
               "Vérifie que c'est bien un export TkeySoft avec les codes 00010/00011.")
    st.stop()

# ── Affichage chauffeur ─────────────────────────────────────
nom_complet = f"{info.get('prenom','')} {info.get('nom','')}".strip() or "INCONNU"

st.markdown("### 👤 Chauffeur")
col_a, col_b, col_c = st.columns(3)
col_a.markdown(f"**Nom**\n\n{nom_complet}")
col_b.markdown(f"**Période**\n\n{info.get('debut','?')} → {info.get('fin','?')}")
col_c.markdown(f"**Carte**\n\n`{info.get('carte','N/A')}`")

# ── Métriques globales ──────────────────────────────────────
total_c, total_d = compute_totals(par_jour)
total_t = total_c + total_d
alertes = detect_alertes(par_jour)

st.markdown("### 📊 Totaux")
m1, m2, m3, m4 = st.columns(4)
m1.metric("Jours travaillés", len(par_jour))
m2.metric("Conduite", minutes_to_str(total_c))
m3.metric("Disponibilité", minutes_to_str(total_d))
m4.metric("TOTAL", minutes_to_str(total_t))

if alertes:
    st.warning(f"⚠️ {len(alertes)} journée(s) avec plus de 9h de conduite (dérogation requise).")

# ── Tableau journalier ──────────────────────────────────────
st.markdown("### 📅 Détail journalier")

rows = []
for d in sorted(par_jour.keys(), key=to_date):
    c = par_jour[d]["conduite"]
    disp = par_jour[d]["dispo"]
    rows.append({
        "Date": d,
        "Conduite": minutes_to_str(c),
        "Disponibilité": minutes_to_str(disp),
        "Total": minutes_to_str(c + disp),
        "⚠️": "🔴" if c > SEUIL_CONDUITE_JOUR else "",
    })

df_jours = pd.DataFrame(rows)
st.dataframe(df_jours, hide_index=True, use_container_width=True)

# ── Récap hebdo ─────────────────────────────────────────────
semaines = group_by_week(par_jour)
if len(semaines) > 1:
    st.markdown("### 🗓️ Récap hebdomadaire")
    sem_rows = []
    for (annee, num), v in sorted(semaines.items()):
        sem_rows.append({
            "Semaine": f"S{num:02d} / {annee}",
            "Jours": v["jours"],
            "Conduite": minutes_to_str(v["conduite"]),
            "Disponibilité": minutes_to_str(v["dispo"]),
            "Total": minutes_to_str(v["conduite"] + v["dispo"]),
        })
    st.dataframe(pd.DataFrame(sem_rows), hide_index=True, use_container_width=True)

# ── Alertes détaillées ──────────────────────────────────────
if alertes:
    st.markdown("### 🚨 Journées en dépassement")
    for d, c in sorted(alertes, key=lambda x: to_date(x[0])):
        st.markdown(f"- **{d}** : {minutes_to_str(c)} de conduite")

# ── Downloads ───────────────────────────────────────────────
st.markdown("### 💾 Télécharger les récapitulatifs")

basename = build_output_basename(info)
source_name = uploaded.name

col_pdf, col_csv = st.columns(2)
with col_pdf:
    st.download_button(
        "📄 Télécharger le PDF",
        data=build_pdf_bytes(info, par_jour, source_filename=source_name),
        file_name=f"{basename}.pdf",
        mime="application/pdf",
        use_container_width=True,
    )
with col_csv:
    st.download_button(
        "📊 Télécharger le CSV (Excel)",
        data=build_csv_bytes(par_jour),
        file_name=f"{basename}.csv",
        mime="text/csv",
        use_container_width=True,
    )

st.caption("Les fichiers sont générés à la volée — rien n'est stocké sur le serveur.")
