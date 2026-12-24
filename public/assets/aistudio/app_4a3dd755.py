from nicegui import ui
from core.config import load_config
from core.db import initialize
from core.system import system_info
from widgets.system_clock import clock_widget, system_widget
from widgets.resources import resource_widget, process_widget, network_widget
from widgets.data_widgets import weather_widget, market_widget, news_widget, rates_widget


CONFIG = load_config()


def section(title, subtitle=None):
    with ui.element("section").classes("dashboard-card"):
        ui.label(title).classes("card-title")
        if subtitle:
            ui.label(subtitle).classes("card-subtitle")


@ui.page("/")
def dashboard():
    ui.add_head_html("""
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet">
    """)
    ui.add_head_html("<meta name='viewport' content='width=device-width, initial-scale=1'>")

    ui.colors(primary="#38f9d7", secondary="#38a6ff", accent="#38f9d7")
    ui.query(".q-page").classes("app-root")

    with ui.header().classes("topbar"):
        ui.label("NEON//COMMAND").classes("brand")
        ui.label("SYSTEMS ONLINE").classes("status-pill")
        ui.space()
        theme = ui.switch("LIGHT").props("dense dark")

        def toggle_theme(event):
            ui.run_javascript("document.documentElement.classList.toggle('light-theme', %s)" % ("true" if event.value else "false"))
        theme.on_value_change(toggle_theme)

    with ui.left_drawer(fixed=True).classes("sidebar").props("width=210"):
        ui.label("WORKSPACE").classes("sidebar-caption")
        for label, target in [("OVERVIEW", "overview"), ("SYSTEM", "system"), ("MARKET", "market"), ("NEWS", "news"), ("NOTES", "notes")]:
            ui.button(label, icon="grid_view", on_click=lambda e, t=target: ui.run_javascript(f"document.getElementById('{t}')?.scrollIntoView({{behavior:'smooth'}})")).classes("nav-item")
        ui.separator().classes("nav-separator")
        ui.label("LOCAL").classes("sidebar-caption")
        ui.label("DHAKA  •  UTC+06").classes("sidebar-meta")

    with ui.column().classes("main-layout"):
        ui.label("COMMAND OVERVIEW").classes("page-title")
        ui.label("REAL-TIME OPERATIONS / LOCAL TELEMETRY").classes("page-subtitle")

        with ui.grid(columns="repeat(5, minmax(0, 1fr))").classes("widget-grid all-widgets"):
            with ui.card().classes("dashboard-card"):
                ui.label("WORLD CLOCK").classes("card-title")
                clock_widget()
            with ui.card().classes("dashboard-card"):
                ui.label("RESOURCE PULSE").classes("card-title")
                resource_widget()
                ui.label("RAM / LIVE").classes("metric-label")
            with ui.card().classes("dashboard-card"):
                ui.label("WEATHER").classes("card-title")
                weather_widget(CONFIG["weather"]["city"])
            with ui.card().classes("dashboard-card"):
                ui.label("SYSTEM PROFILE").classes("card-title")
                system_widget()
            with ui.card().classes("dashboard-card"):
                ui.label("MY NETWORK").classes("card-title")
                network_widget()
            with ui.card().classes("dashboard-card"):
                ui.label("TOP PROCESSES").classes("card-title")
                process_widget()
            with ui.card().classes("dashboard-card"):
                ui.label("GLOBAL RATES").classes("card-title")
                rates_widget()
            with ui.card().classes("dashboard-card"):
                ui.label("BANGLADESH SHARE MARKET").classes("card-title")
                market_widget(CONFIG["market"]["watchlist"])
            with ui.card().classes("dashboard-card"):
                ui.label("WATCHLIST").classes("card-title")
                with ui.row().classes("w-full gap-2"):
                    for symbol in CONFIG["market"]["watchlist"]:
                        ui.label(symbol).classes("source-tag")
                ui.label("Add/edit symbols in config.yaml").classes("tiny muted")
            with ui.card().classes("dashboard-card"):
                ui.label("DAILY LEADING NEWS").classes("card-title")
                news_widget(CONFIG["news"]["feeds"])
            with ui.card().classes("dashboard-card"):
                ui.label("QUICK NOTES").classes("card-title")
                notes_ui()
def notes_ui():
    from core.db import connect
    title = ui.input("Title").classes("w-full")
    body = ui.textarea("Note").classes("w-full")

    def save():
        if not title.value.strip():
            ui.notify("Add a title", type="warning")
            return
        with connect() as db:
            db.execute("INSERT INTO notes(title, body) VALUES (?, ?)", (title.value.strip()[:200], body.value[:10000]))
        title.value = ""
        body.value = ""
        refresh()
        ui.notify("Note saved", type="positive")

    ui.button("SAVE NOTE", icon="save", on_click=save).classes("action-button")
    notes = ui.column().classes("w-full")

    def refresh():
        notes.clear()
        with connect() as db:
            rows = db.execute("SELECT id,title,body FROM notes ORDER BY id DESC LIMIT 12").fetchall()
        with notes:
            for row in rows:
                with ui.expansion(row["title"], icon="description").classes("note-row"):
                    ui.label(row["body"] or "(empty)").classes("muted")

    refresh()


ui.add_css("""
:root {
  --bg:#060914; --panel:#0b1020cc; --panel-solid:#0d1426; --line:#1a2d48;
  --text:#dce7f5; --muted:#7890ab; --cyan:#38f9d7; --blue:#38a6ff;
}
* { box-sizing:border-box; }
body, .app-root { background:radial-gradient(circle at 70% 10%,#10244955,transparent 32%),var(--bg)!important; color:var(--text)!important; font-family:'Plus Jakarta Sans',sans-serif; }
.topbar { background:#080c18dd!important; border-bottom:1px solid var(--line); height:58px; backdrop-filter:blur(16px); }
.brand { font-family:'IBM Plex Mono',monospace; color:var(--cyan); letter-spacing:.16em; font-weight:700; }
.sidebar { background:#080c18ee!important; border-right:1px solid var(--line); margin-top:58px!important; padding:18px 10px; }
.sidebar-caption { color:var(--muted); font:700 10px 'IBM Plex Mono'; letter-spacing:.18em; margin:10px 8px; }
.sidebar-meta { color:#91a8c2; font:11px 'IBM Plex Mono'; margin:8px; }
.nav-item { width:100%; justify-content:flex-start!important; background:transparent!important; color:#91a8c2!important; border:1px solid transparent; margin:3px 0; font:11px 'IBM Plex Mono'; }
.nav-item:hover { color:var(--cyan)!important; border-color:#38f9d744; background:#38f9d708!important; }
.nav-separator { background:var(--line); margin:12px 5px; }
.main-layout { margin:58px 0 40px 210px; padding:20px 24px; max-width:none; width:auto; }
.page-title { font:700 22px 'IBM Plex Mono'; letter-spacing:.08em; margin-top:28px; }
.page-subtitle { color:var(--muted); font:11px 'IBM Plex Mono'; letter-spacing:.12em; margin:4px 0 18px; }
.widget-grid { gap:18px; margin:12px 0 20px; }
.all-widgets { gap:12px; align-items:stretch; grid-auto-rows:390px; }
.dashboard-card { width:100%; height:390px; min-width:0; overflow:hidden; padding:12px!important; background:linear-gradient(145deg,#0d1426dd,#090d1bd9)!important; border:1px solid var(--line)!important; border-radius:10px!important; box-shadow:0 12px 36px #0005!important; backdrop-filter:blur(12px); color:var(--text)!important; }
.dashboard-card:hover { border-color:#38f9d755!important; }
.wide { margin:12px 0; }
.card-title { font:700 12px 'IBM Plex Mono'; letter-spacing:.12em; color:#dce7f5; }
.card-subtitle,.muted { color:var(--muted); }
.tiny { font-size:11px; }
.status-pill,.source-tag { width:max-content; color:var(--cyan)!important; border:1px solid #38f9d766; background:#38f9d70b; border-radius:4px; padding:3px 7px; font:700 9px 'IBM Plex Mono'; letter-spacing:.08em; }
.digital-clock { font:700 34px 'IBM Plex Mono'; color:var(--cyan); letter-spacing:.05em; margin-top:12px; }
.analog-clock { position:relative; width:90px;height:90px;border:1px solid #38f9d766;border-radius:50%;box-shadow:0 0 20px #38f9d711;margin:8px auto; }
.clock-hand { position:absolute; left:44px; bottom:44px; transform-origin:50% 100%; border-radius:3px; }
.clock-hand.hour { height:26px; width:3px; background:#dce7f5; }
.clock-hand.minute { height:36px; width:2px; background:var(--blue); }
.clock-hand.second { height:39px; width:1px; background:var(--cyan); }
.clock-pin { position:absolute;width:6px;height:6px;border-radius:50%;background:var(--cyan);left:42px;top:42px; }
.hero-metric { color:var(--cyan); font:700 38px 'IBM Plex Mono'; }
.metric-label { color:var(--muted); font:700 9px 'IBM Plex Mono'; letter-spacing:.12em; }
.metric-value { color:#dce7f5; font:500 12px 'IBM Plex Mono'; }
.process-row { border-bottom:1px solid #ffffff08; padding:5px 2px; font-size:12px; }
.network-list { max-height:315px; overflow:auto; }
.network-name { color:#38f9d7; font:700 11px 'IBM Plex Mono'; margin-top:5px; }
.network-address { color:#65aee8; font:10px 'IBM Plex Mono'; overflow-wrap:anywhere; }
.network-traffic { color:#7890ab; font:9px 'IBM Plex Mono'; border-bottom:1px solid #1a2d4888; padding-bottom:5px; }
.market-row { border-bottom:1px solid #ffffff0b; width:100%; padding:8px 2px; font:12px 'IBM Plex Mono'; }
.market-summary { color:#65aee8; font:10px 'IBM Plex Mono'; margin:6px 0; }
.market-ticker { width:100%; overflow:hidden; border-top:1px solid #38f9d733; border-bottom:1px solid #38f9d733; background:#38f9d70a; margin:5px 0 8px; }
.market-ticker-track { display:flex!important; width:max-content; animation:market-scroll 32s linear infinite; }
.ticker-item { flex:none; color:#38f9d7; border-right:1px solid #38f9d733; padding:5px 14px; white-space:nowrap; font:10px 'IBM Plex Mono'; }
@keyframes market-scroll { from { transform:translateX(0); } to { transform:translateX(-50%); } }
.news-list { max-height:315px; overflow:auto; }
.news-item { border-bottom:1px solid var(--line); padding:10px 4px; }
.news-title { cursor:pointer; margin-top:4px; line-height:1.35; }
.news-title:hover { color:var(--cyan); }
.action-button { background:var(--cyan)!important; color:#04110f!important; font:700 11px 'IBM Plex Mono'; }
.note-row { width:100%; border:1px solid var(--line); border-radius:8px; margin:5px 0; }
.q-field__native, .q-field__input, .q-field textarea, .note-row { color:#65aee8!important; }
.q-field__label { color:#65aee8!important; }
.note-row .q-item__label, .note-row .muted { color:#65aee8!important; }
.light-theme { filter:invert(.92) hue-rotate(180deg); }
.light-theme img { filter:invert(1) hue-rotate(180deg); }
@media(max-width:800px) {
  .sidebar { width:64px!important; }
  .sidebar .nav-item { font-size:0; }
  .sidebar-caption,.sidebar-meta { display:none; }
  .main-layout { margin-left:64px; padding:20px 14px; }
  .all-widgets { grid-template-columns:repeat(2, minmax(0, 1fr))!important; }
}
@media(min-width:801px) and (max-width:1200px) {
  .all-widgets { grid-template-columns:repeat(3, minmax(0, 1fr))!important; }
}
""", shared=True)


initialize()


def main():
    ui.run(title=CONFIG["app"]["title"], port=8080, reload=False, show=True)


if __name__ in {"__main__", "__mp_main__"}:
    main()
