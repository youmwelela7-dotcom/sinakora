/* SinaKora - vanilla SPA. Hash routes, live ESPN refresh, AR/EN. */
(function () {
  'use strict';

  let DATA = null;
  let LANG = /([?&])lang=ar\b/.test(location.search) ? 'ar' : 'en';
  let LIVE = {}; // matchId -> {status, detail, completed, minute, homeScore, awayScore}
  const EXPANDED = new Set();

  const STR = {
    matches: { en: 'Matches', ar: 'المباريات' },
    leagues: { en: 'Leagues', ar: 'الدوريات' },
    news: { en: 'News', ar: 'الأخبار' },
    standings: { en: 'Standings', ar: 'الترتيب' },
    highlights: { en: 'Highlights', ar: 'الملخصات' },
    todayMatches: { en: "Today's Matches", ar: 'مباريات اليوم' },
    allMatches: { en: 'All Matches', ar: 'كل المباريات' },
    latestNews: { en: 'Latest Football News', ar: 'آخر أخبار كرة القدم' },
    seeAllNews: { en: 'See All News', ar: 'كل الأخبار' },
    seeAllHigh: { en: 'See All Highlights', ar: 'كل الملخصات' },
    live: { en: 'LIVE', ar: 'مباشر' },
    ft: { en: 'FT', ar: 'انتهت' },
    upcoming: { en: 'Upcoming', ar: 'القادمة' },
    results: { en: 'Results', ar: 'النتائج' },
    fixtures: { en: 'Fixtures & Results', ar: 'المباريات والنتائج' },
    fullTable: { en: 'Table', ar: 'الجدول' },
    team: { en: 'Team', ar: 'الفريق' },
    pts: { en: 'Pts', ar: 'نقاط' },
    played: { en: 'P', ar: 'لعب' },
    won: { en: 'W', ar: 'ف' },
    drawn: { en: 'D', ar: 'ت' },
    lost: { en: 'L', ar: 'خ' },
    gd: { en: 'GD', ar: '+/-' },
    goals: { en: 'Goals', ar: 'هدف' },
    topScorers: { en: 'Top Scorers', ar: 'الهدافون' },
    all: { en: 'All', ar: 'الكل' },
    searchPH: { en: 'Search...', ar: 'ابحث...' },
    watchLive: { en: 'Watch Live', ar: 'مشاهدة مباشرة' },
    matchCenter: { en: 'Match Center', ar: 'مركز المباراة' },
    h2h: { en: 'Head-to-Head', ar: 'المواجهات السابقة' },
    form: { en: 'Recent Form', ar: 'آخر النتائج' },
    venue: { en: 'Venue', ar: 'الملعب' },
    noMatches: { en: 'No matches in this window', ar: 'لا مباريات في هذه الفترة' },
    top5Note: { en: 'Top 5 shown, free data source limit', ar: 'أول 5 فرق فقط، حدود المصدر المجاني' },
    egyBreak: { en: 'Egyptian league is on a break, resumes 8 Dec', ar: 'الدوري المصري في فترة توقف، يعود 8 ديسمبر' },
    liveData: { en: 'Scores refresh live every minute', ar: 'النتائج تتحدث مباشرة كل دقيقة' },
    snapshot: { en: 'Data updated', ar: 'بيانات محدثة' },
    noResults: { en: 'No team matches your search', ar: 'لا يوجد فريق بهذا الاسم' },
    tapFor: { en: 'Tap a match for head-to-head and team form', ar: 'اضغط على أي مباراة لعرض المواجهات السابقة وحالة الفريقين' },
    noDetails: { en: 'No extra data for this match', ar: 'لا توجد بيانات إضافية لهذه المباراة' },
    viewLeague: { en: 'Open league page', ar: 'صفحة الدوري' },
  };
  const t = k => (STR[k] ? STR[k][LANG] : k);

  const AR_TEAMS = {
    'Arsenal': 'أرسنال', 'Liverpool': 'ليفربول', 'Manchester City': 'مانشستر سيتي', 'Man City': 'مانشستر سيتي',
    'Manchester United': 'مانشستر يونايتد', 'Man United': 'مانشستر يونايتد', 'Man Utd': 'مانشستر يونايتد',
    'Chelsea': 'تشيلسي', 'Tottenham': 'توتنهام', 'Tottenham Hotspur': 'توتنهام',
    'Newcastle': 'نيوكاسل', 'Newcastle United': 'نيوكاسل', 'Aston Villa': 'أستون فيلا', 'Brighton': 'برايتون', 'West Ham': 'وست هام',
    'Crystal Palace': 'كريستال بالاس', 'C Palace': 'كريستال بالاس', 'Everton': 'إيفرتون', 'Fulham': 'فولهام', 'Wolves': 'ولفرهامبتون',
    'Real Madrid': 'ريال مدريد', 'Barcelona': 'برشلونة', 'Atlético Madrid': 'أتلتيكو مدريد', 'Atletico Madrid': 'أتلتيكو مدريد',
    'Athletic Club': 'أتلتيك بلباو', 'Real Sociedad': 'ريال سوسيداد', 'Villarreal': 'فياريال', 'Real Betis': 'ريال بيتيس', 'Sevilla': 'إشبيلية', 'Valencia': 'فالنسيا',
    'Inter': 'إنتر ميلان', 'AC Milan': 'ميلان', 'Napoli': 'نابولي', 'Juventus': 'يوفنتوس', 'Roma': 'روما', 'AS Roma': 'روما', 'Lazio': 'لاتسيو', 'Atalanta': 'أتالانتا',
    'Bayern Munich': 'بايرن ميونخ', 'Borussia Dortmund': 'بوروسيا دورتموند', 'Dortmund': 'بوروسيا دورتموند', 'Bayer Leverkusen': 'باير ليفركوزن', 'RB Leipzig': 'لايبزيج',
    'Paris Saint-Germain': 'باريس سان جيرمان', 'PSG': 'باريس سان جيرمان', 'Marseille': 'مارسيليا', 'Monaco': 'موناكو', 'AS Monaco': 'موناكو', 'Lyon': 'ليون', 'Lille': 'ليل',
    'Al Ahly': 'الأهلي', 'Zamalek': 'الزمالك', 'Pyramids': 'بيراميدز', 'Ceramica Cleopatra': 'سيراميكا كليوباترا', 'Al Masry': 'المصري',
    'Smouha': 'سموحة', 'ENPPI': 'إنبي', 'ZED': 'زد', 'Wadi Degla': 'وادي دجلة', 'El Gouna': 'الجونة',
    'National Bank of Egypt': 'البنك الأهلي', 'Petrojet': 'بتروجت', 'Modern Sport': 'مودرن سبورت', "Tala'ea El Gaish": 'طلائع الجيش',
    'Al Ittihad Alexandria': 'الاتحاد السكندري', 'Ghazl El Mahalla': 'غزل المحلة', 'Al Mokawloon Al Arab': 'المقاولون العرب',
    'Haras El Hodoud': 'حرس الحدود', 'Kahrabaa Ismailia': 'كهرباء الإسماعيلية', 'Pharco': 'فاركو', 'Ismaily': 'الإسماعيلي',
    'Al Hilal': 'الهلال', 'Al Nassr': 'النصر', 'Al Ittihad': 'الاتحاد', 'Al Ahli': 'الأهلي السعودي', 'Al Shabab': 'الشباب',
    'Al Ettifaq': 'الاتفاق', 'Al Taawoun': 'التعاون', 'Al Fateh': 'الفتح', 'Al Riyadh': 'الرياض', 'Al Fayha': 'الفيحاء',
    'Damac': 'ضمك', 'Al Okhdood': 'الأخدود', 'Al Khaleej': 'الخليج', 'Al Kholood': 'الخلود', 'Neom SC': 'نيوم', 'Al Qadsiah': 'القادسية',
    'Ajax': 'أياكس', 'Celtic': 'سيلتيك', 'Galatasaray': 'جالطة سراي', 'Fenerbahçe': 'فنربخشة', 'Benfica': 'بنفيكا', 'Porto': 'بورتو',
    'Sporting CP': 'سبورتنج لشبونة', 'Club Brugge': 'كلوب بروج', 'Olympiacos': 'أولمبياكوس', 'Copenhagen': 'كوبنهاجن',
  };
  const AR_PLAYERS = {
    'Erling Haaland': 'إيرلينج هالاند', 'Alexander Isak': 'ألكسندر إيزاك', 'Marcus Tavernier': 'ماركوس تافيرنير',
    'Raphinha': 'رافينيا', 'Kylian Mbappé': 'كيليان مبابي', 'Yassir Zabiri': 'ياسر الزبيري',
    'Donyell Malen': 'دونيل مالين', 'Gustavo Varela': 'جوستافو فاريلا', 'Nikola Krstovic': 'نيكولا كرستوفيتش',
    'Niclas Füllkrug': 'نيكلاس فولكروج', 'Patrik Schick': 'باتريك شيك', 'Phillip Tietz': 'فيليب تيتز',
    'Amine Gouiri': 'أمين جويري', 'Lassine Sinayoko': 'لاسين سينايوكو', 'Elye Wahi': 'إيلي واهي',
    'Luis Suárez': 'لويس سواريز', 'Tasos Douvikas': 'تاسوس دوفيكاس',
    'Ivan Toney': 'إيفان توني', 'Cristiano Ronaldo': 'كريستيانو رونالدو', 'Tijjani Reijnders': 'تايجاني رايندرز',
    'Mohamed Salah': 'محمد صلاح',
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const teamName = tm => LANG === 'ar' ? (AR_TEAMS[tm.name] || AR_TEAMS[tm.fullName] || tm.name) : tm.name;
  const lgName = l => LANG === 'ar' ? l.nameAr : l.nameEn;
  const lgShort = l => LANG === 'ar' ? l.shortAr : l.shortEn;

  function logo(path, alt, cls) {
    if (path) return `<img class="${cls || ''}" src="${esc(path)}" alt="${esc(alt)}" loading="lazy" onerror="this.outerHTML=window.__fb('${esc(alt)}')">`;
    return window.__fb(alt);
  }
  window.__fb = alt => `<span class="lg-fb">${esc(String(alt || '?').slice(0, 2))}</span>`;

  function fmtTime(iso) {
    return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
  }
  function fmtDay(iso) {
    return new Intl.DateTimeFormat(LANG === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso));
  }

  function withLive(m) {
    const u = LIVE[m.id];
    if (!u) return m;
    return Object.assign({}, m, {
      status: u.status || m.status, detail: u.detail || m.detail,
      completed: u.completed !== undefined ? u.completed : m.completed,
      minute: u.minute !== undefined ? u.minute : m.minute,
      home: Object.assign({}, m.home, { score: u.homeScore !== undefined ? u.homeScore : m.home.score }),
      away: Object.assign({}, m.away, { score: u.awayScore !== undefined ? u.awayScore : m.away.score }),
    });
  }
  const allMatches = () => DATA.leagues.flatMap(l => l.matches).map(withLive);
  const leagueOf = slug => DATA.leagues.find(l => l.slug === slug);

  function chip(m) {
    if (m.status === 'in') return `<span class="sk-chip live"><span class="sk-dot"></span>${t('live')} ${m.minute ? esc(m.minute) : ''}</span>`;
    if (m.status === 'post') return `<span class="sk-chip ft">${t('ft')}</span>`;
    return `<span class="sk-chip time">${fmtTime(m.date)}</span>`;
  }

  function matchCell(m) {
    const played = m.status !== 'pre' && m.home.score != null && m.away.score != null;
    return `<div class="sk-cell ${m.status === 'in' ? 'live' : ''}" data-match="${esc(m.id)}">
      <div class="sk-cell-top">
        ${chip(m)}
        <div class="sk-cell-teams">
          <span class="sk-cell-side">${logo(m.home.logo, m.home.name)}<span class="nm">${esc(teamName(m.home))}</span></span>
          <span class="sk-cell-score">${played ? `${esc(m.home.score)} - ${esc(m.away.score)}` : `<span class="sk-cell-vs">${LANG === 'ar' ? 'ضد' : 'VS'}</span>`}</span>
          <span class="sk-cell-side away"><span class="nm">${esc(teamName(m.away))}</span>${logo(m.away.logo, m.away.name)}</span>
        </div>
      </div>
      ${EXPANDED.has(m.id) ? matchDetail(m) : ''}
    </div>`;
  }

  function matchDetail(m) {
    const d = (DATA.details || {})[m.id];
    if (!d) return `<div class="sk-detail"><span class="sk-nodetails">${t('noDetails')}</span></div>`;
    let html = `<div class="sk-detail">`;
    if (d.venue) html += `<div class="venue">${t('venue')}: ${esc(d.venue)}</div>`;
    if (d.h2h && d.h2h.events && d.h2h.events.length) {
      html += `<h4>${t('h2h')} · ${esc(d.h2h.summary || '')}</h4>`;
      for (const e of d.h2h.events) {
        html += `<div class="sk-h2h-row"><span>${esc(LANG === 'ar' ? (AR_TEAMS[e.homeName] || e.homeName) : e.homeName)} ${e.homeScore != null ? `${e.homeScore} - ${e.awayScore}` : ''} ${esc(LANG === 'ar' ? (AR_TEAMS[e.awayName] || e.awayName) : e.awayName)}</span><span class="d">${esc(e.date.slice(0, 10))}</span></div>`;
      }
    }
    if (d.form && d.form.length) {
      html += `<h4>${t('form')}</h4>`;
      for (const f of d.form) {
        const tm = String(f.teamId) === m.home.id ? m.home : m.away;
        html += `<div class="sk-form"><span class="who">${esc(teamName(tm))}</span>` +
          f.events.map(e => `<span class="sk-fb ${esc(e.result || 'D')}" title="${esc(e.atVs)} ${esc(e.opponent)} ${esc(e.score)}">${esc(e.result || '-')}</span>`).join('') +
          `<span class="sc">${f.events.map(e => `${esc(e.atVs)} ${esc(e.opponent)} ${esc(e.score)}`).join(' · ')}</span></div>`;
      }
    }
    html += `</div>`;
    return html;
  }

  function hero() {
    const all = allMatches();
    const m = all.find(x => x.status === 'in') || all.find(x => x.id === DATA.hero) || all[0];
    if (!m) return '';
    const lg = leagueOf(m.league);
    const played = m.status !== 'pre' && m.home.score != null && m.away.score != null;
    return `<section class="sk-hero">
      <img class="sk-hero-bg" src="stadium.jpg" alt="">
      <div class="sk-hero-shade"></div>
      <div class="sk-hero-in">
        <div class="sk-hero-top">
          ${m.status === 'in' ? `<span class="sk-badge"><span class="sk-dot" style="background:#111"></span>${t('live')}</span>` : `<span class="sk-badge upcoming">${fmtDay(m.date)} · ${fmtTime(m.date)}</span>`}
          <span class="sk-hero-league">${logo(lg.logo, lg.nameEn)} ${esc(lgName(lg))}</span>
        </div>
        <div class="sk-hero-mid">
          <div class="sk-hero-team">${logo(m.home.logo, m.home.name)}<span class="nm">${esc(teamName(m.home))}</span></div>
          <div class="sk-hero-center">
            ${played ? `<div class="sk-hero-score">${esc(m.home.score)} - ${esc(m.away.score)}</div>` : `<div class="sk-hero-vs">${LANG === 'ar' ? 'ضد' : 'VS'}</div>`}
            <div class="sk-hero-meta">
              ${m.status === 'in' && m.minute ? `<span class="sk-hero-minute">${esc(m.minute)}</span>` : ''}
              ${m.status === 'post' ? `<span>${t('ft')} · ${fmtDay(m.date)}</span>` : ''}
            </div>
            ${m.link ? `<a class="sk-watch" href="${esc(m.link)}" target="_blank" rel="noopener">▶ ${m.status === 'in' ? t('watchLive') : t('matchCenter')}</a>` : ''}
          </div>
          <div class="sk-hero-team">${logo(m.away.logo, m.away.name)}<span class="nm">${esc(teamName(m.away))}</span></div>
        </div>
      </div>
    </section>`;
  }

  function strip(active) {
    return `<nav class="sk-strip">${DATA.leagues.map(l =>
      `<a href="#/league/${l.slug}" class="${active === l.slug ? 'on' : ''}">${logo(l.logo, l.nameEn)}<span>${esc(lgShort(l))}</span></a>`
    ).join('')}</nav>`;
  }

  function standingsPanel(lg, full) {
    const rows = full ? lg.table : lg.table.slice(0, 5);
    if (!rows.length) return '';
    return `<section class="sk-panel">
      <div class="sk-panel-head">
        <span class="sk-panel-title">${logo(lg.logo, lg.nameEn)} ${esc(lgName(lg))}</span>
        ${full ? '' : `<a class="sk-more" href="#/league/${lg.slug}">${t('fullTable')} &gt;</a>`}
      </div>
      <table class="sk-table">
        <thead><tr><th>#</th><th>${t('team')}</th><th>${t('played')}</th>${full ? `<th>${t('won')}</th><th>${t('drawn')}</th><th>${t('lost')}</th>` : ''}<th>${t('gd')}</th><th>${t('pts')}</th></tr></thead>
        <tbody>${rows.map(r => `<tr class="${r.rank === 1 ? 'first' : ''}">
          <td>${r.rank}</td>
          <td><span class="sk-tcell">${logo(r.team.logo, r.team.name)}<bdi>${esc(teamName(r.team))}</bdi></span></td>
          <td>${esc(r.played)}</td>${full ? `<td>${esc(r.won)}</td><td>${esc(r.drawn)}</td><td>${esc(r.lost)}</td>` : ''}<td dir="ltr">${esc(r.gd)}</td><td class="pts">${esc(r.points)}</td>
        </tr>`).join('')}</tbody>
      </table>
      ${lg.source === 'tsdb' ? `<p class="sk-note">${t('top5Note')}</p>` : ''}
    </section>`;
  }

  function scorersPanel(lg) {
    const list = (DATA.scorers || {})[lg.slug] || [];
    if (!list.length) return '';
    return `<section class="sk-panel">
      <div class="sk-panel-head"><span class="sk-panel-title"><span class="ic">⚽</span> ${t('topScorers')}</span></div>
      ${list.map((s, i) => `<div class="sk-scorer">
        <span class="rk">${i + 1}</span>
        ${s.headshot ? `<img class="face" src="${esc(s.headshot)}" alt="${esc(s.name)}" loading="lazy" onerror="this.outerHTML=window.__fb('${esc(s.name)}')">` : `<span class="lg-fb" style="width:44px;height:44px">${esc(s.name.split(' ').map(w => w[0]).slice(0, 2).join(''))}</span>`}
        <span class="who"><span class="n">${esc(LANG === 'ar' ? (AR_PLAYERS[s.name] || s.name) : s.name)}</span><span class="t">${s.team ? esc(LANG === 'ar' ? (AR_TEAMS[s.team] || s.team) : s.team) : ''}</span></span>
        <span class="g"><span class="v">${esc(String(s.goals))}</span><br><span class="u">${t('goals')}</span></span>
      </div>`).join('')}
    </section>`;
  }

  function newsCards(items, max) {
    const list = items.slice(0, max || items.length);
    if (!list.length) return `<p class="sk-empty">${t('noMatches')}</p>`;
    return `<div class="sk-news">${list.map(n => `
      <a class="sk-news-card" href="${esc(n.link)}" target="_blank" rel="noopener">
        <div class="sk-news-img">${n.image ? `<img src="${esc(n.image)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>
        <div class="sk-news-body">
          <h3>${esc(n.title)}</h3>
          <div class="sk-news-meta">${n.source ? `<span class="src">${esc(n.source)}</span>` : ''}${n.date ? `<span>${fmtDay(n.date)}</span>` : ''}</div>
        </div>
      </a>`).join('')}</div>`;
  }

  function highCards(matches, max) {
    const done = matches.filter(m => m.status === 'post' && m.home.score != null)
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, max || 99);
    if (!done.length) return `<p class="sk-empty">${t('noMatches')}</p>`;
    return `<div class="sk-highs">${done.map(m => {
      const q = encodeURIComponent(`${m.home.fullName} ${m.away.fullName} highlights`);
      return `<a class="sk-high-card" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">
        <div class="sk-high-thumb">${logo(m.home.logo, m.home.name)}<span class="sk-play">▶</span>${logo(m.away.logo, m.away.name)}</div>
        <div class="sk-high-body"><span class="t"><bdi>${esc(teamName(m.home))} ${esc(m.home.score)} - ${esc(m.away.score)} ${esc(teamName(m.away))}</bdi></span><span class="d">${fmtDay(m.date)}</span></div>
      </a>`;
    }).join('')}</div>`;
  }

  // ---------- pages ----------
  function pageHome() {
    const all = allMatches();
    const today = new Date().toDateString();
    const todays = all.filter(m => new Date(m.date).toDateString() === today);
    const grouped = DATA.leagues
      .map(l => ({ l, ms: todays.filter(m => m.league === l.slug).sort((a, b) => a.date.localeCompare(b.date)) }))
      .filter(g => g.ms.length);
    const tableLeague = leagueOf('eng.1') || DATA.leagues[0];
    return hero() + strip() + `
      <div class="sk-grid">
        <div>
          <div class="sk-sec-head"><h2><span class="ic">📅</span> ${t('todayMatches')}</h2><a class="sk-more" href="#/matches">${t('allMatches')} &gt;</a></div>
          ${grouped.length ? grouped.map(g => `
            <div class="sk-group">
              <div class="sk-group-head"><span>${logo(g.l.logo, g.l.nameEn)} ${esc(lgName(g.l))}</span><a class="sk-more" href="#/league/${g.l.slug}">${t('viewLeague')} &gt;</a></div>
              <div class="sk-cells">${g.ms.map(matchCell).join('')}</div>
            </div>`).join('') : `<p class="sk-empty">${t('noMatches')}</p>`}
          <p class="sk-note">${t('tapFor')}</p>
          <div class="sk-sec-head" style="margin-top:24px"><h2><span class="ic">📰</span> ${t('latestNews')}</h2><a class="sk-more" href="#/news">${t('seeAllNews')} &gt;</a></div>
          ${newsCards(LANG === 'ar' ? DATA.newsAr : DATA.newsEn, 3)}
          <div class="sk-sec-head" style="margin-top:24px"><h2><span class="ic">▶</span> ${t('highlights')}</h2><a class="sk-more" href="#/highlights">${t('seeAllHigh')} &gt;</a></div>
          ${highCards(all, 3)}
        </div>
        <aside>
          ${standingsPanel(tableLeague, false)}
          ${scorersPanel(tableLeague)}
        </aside>
      </div>`;
  }

  function pageMatches() {
    const all = allMatches().sort((a, b) => a.date.localeCompare(b.date));
    const byDay = {};
    for (const m of all) {
      const k = new Date(m.date).toDateString();
      (byDay[k] = byDay[k] || []).push(m);
    }
    return `<div class="sk-sec-head" style="margin-top:22px"><h2><span class="ic">📅</span> ${t('matches')}</h2></div>
      <p class="sk-note">${t('tapFor')}</p>` +
      Object.keys(byDay).map(day => {
        const ms = byDay[day];
        return `<div class="sk-day">${fmtDay(ms[0].date)}</div>` + DATA.leagues.map(l => {
          const gm = ms.filter(m => m.league === l.slug);
          if (!gm.length) return '';
          return `<div class="sk-group"><div class="sk-group-head"><span>${logo(l.logo, l.nameEn)} ${esc(lgName(l))}</span></div><div class="sk-cells">${gm.map(matchCell).join('')}</div></div>`;
        }).join('');
      }).join('');
  }

  function pageLeagues() {
    return `<div class="sk-sec-head" style="margin-top:22px"><h2><span class="ic">🏆</span> ${t('leagues')}</h2></div>
      <div class="sk-lgrid">${DATA.leagues.map(l => `
        <a class="sk-lcard" href="#/league/${l.slug}">${logo(l.logo, l.nameEn)}<span class="n">${esc(lgName(l))}</span><span class="s">${l.table.length} ${LANG === 'ar' ? 'فريق' : 'teams'} · ${l.matches.length} ${LANG === 'ar' ? 'مباراة' : 'matches'}</span></a>
      `).join('')}</div>`;
  }

  function pageLeague(slug) {
    const lg = leagueOf(slug);
    if (!lg) return `<p class="sk-empty">404</p>`;
    const ms = lg.matches.map(withLive);
    const upcoming = ms.filter(m => m.status !== 'post').sort((a, b) => a.date.localeCompare(b.date));
    const results = ms.filter(m => m.status === 'post').sort((a, b) => b.date.localeCompare(a.date));
    return strip(slug) + `
      <div class="sk-league-head">${logo(lg.logo, lg.nameEn)}<div><h1>${esc(lgName(lg))}</h1>${slug === 'egy.1' ? `<p class="sk-note">${t('egyBreak')}</p>` : ''}</div></div>
      <div class="sk-grid">
        <div>
          <div class="sk-sec-head"><h2>${t('fixtures')}</h2></div>
          <p class="sk-note">${t('tapFor')}</p>
          ${upcoming.length ? `<div class="sk-group"><div class="sk-group-head"><span>${t('upcoming')}</span></div><div class="sk-cells">${upcoming.map(matchCell).join('')}</div></div>` : ''}
          ${results.length ? `<div class="sk-group"><div class="sk-group-head"><span>${t('results')}</span></div><div class="sk-cells">${results.map(matchCell).join('')}</div></div>` : ''}
          ${!upcoming.length && !results.length ? `<p class="sk-empty">${t('noMatches')}</p>` : ''}
        </div>
        <aside>${standingsPanel(lg, true)}${scorersPanel(lg)}</aside>
      </div>`;
  }

  function pageNews() {
    return `<div class="sk-sec-head" style="margin-top:22px"><h2><span class="ic">📰</span> ${t('latestNews')}</h2></div>
      ${newsCards(LANG === 'ar' ? DATA.newsAr : DATA.newsEn)}`;
  }

  function pageStandings() {
    return `<div class="sk-sec-head" style="margin-top:22px"><h2><span class="ic">📊</span> ${t('standings')}</h2></div>
      <div class="sk-tables">${DATA.leagues.map(l => standingsPanel(l, true)).join('')}</div>`;
  }

  function pageHighlights() {
    return `<div class="sk-sec-head" style="margin-top:22px"><h2><span class="ic">▶</span> ${t('highlights')}</h2></div>
      ${highCards(allMatches())}`;
  }

  function header(route, query) {
    const item = (r, ic, key) => `<a href="#/${r}" class="${route === r ? 'on' : ''}"><span class="ic">${ic}</span>${t(key)}</a>`;
    return `<header class="sk-header">
      <a class="sk-brand" href="#/"><img src="logo.jpg" alt="AKRAM-NOUR"><span class="sk-word">SinaKora</span></a>
      <nav class="sk-nav">${item('matches', '⚽', 'matches')}${item('leagues', '🏆', 'leagues')}${item('news', '📰', 'news')}${item('standings', '📊', 'standings')}${item('highlights', '▶', 'highlights')}</nav>
      <div class="sk-side">
        <input id="sk-q" class="sk-search" placeholder="${t('searchPH')}" value="${esc(query || '')}" autocomplete="off">
        <div class="sk-lang"><button id="sk-ar" class="${LANG === 'ar' ? 'on' : ''}">AR</button><button id="sk-en" class="${LANG === 'en' ? 'on' : ''}">EN</button></div>
      </div>
    </header>
    <div id="sk-sbox"></div>`;
  }

  function footer() {
    const upd = fmtDay(DATA.generatedAt) + ' ' + fmtTime(DATA.generatedAt);
    return `<footer class="sk-footer"><span>${t('snapshot')}: ${upd} · ${t('liveData')}</span><span>ESPN · TheSportsDB · Youm7 · BBC Sport</span></footer>`;
  }

  function render(query) {
    const hash = location.hash || '#/';
    const parts = hash.replace(/^#\//, '').split('/');
    let route = parts[0] || '';
    let body = '';
    if (route === '' ) body = pageHome();
    else if (route === 'matches') body = pageMatches();
    else if (route === 'leagues') body = pageLeagues();
    else if (route === 'league' && parts[1]) body = pageLeague(parts[1]);
    else if (route === 'news') body = pageNews();
    else if (route === 'standings') body = pageStandings();
    else if (route === 'highlights') body = pageHighlights();
    else body = pageHome();
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
    document.getElementById('app').innerHTML = header(route, query) + `<main class="wrap">${body}</main>` + footer();
    wire(query || '');
  }

  function searchBox(q) {
    const box = document.getElementById('sk-sbox');
    q = (q || '').trim().toLowerCase();
    if (q.length < 2) { box.innerHTML = ''; return; }
    const rows = [];
    for (const l of DATA.leagues) for (const r of l.table) {
      const names = [r.team.name, r.team.fullName, AR_TEAMS[r.team.name] || '', AR_TEAMS[r.team.fullName] || ''];
      if (names.some(n => n && n.toLowerCase().includes(q))) rows.push({ type: 'team', league: l, team: r.team });
    }
    const mh = allMatches().filter(m =>
      [m.home.name, m.home.fullName, m.away.name, m.away.fullName, AR_TEAMS[m.home.name] || '', AR_TEAMS[m.home.fullName] || '', AR_TEAMS[m.away.name] || '', AR_TEAMS[m.away.fullName] || '']
        .some(n => n && n.toLowerCase().includes(q))).slice(0, 8);
    if (!rows.length && !mh.length) { box.innerHTML = `<div class="sk-searchbox"><div class="sk-search-row"><span class="tm">${t('noResults')}</span></div></div>`; return; }
    box.innerHTML = `<div class="sk-searchbox">` +
      rows.slice(0, 5).map(h => `<a class="sk-search-row" href="#/league/${h.league.slug}">${logo(h.team.logo, h.team.name)}<span class="tm">${esc(teamName(h.team))}</span><span class="dt">${esc(lgName(h.league))}</span></a>`).join('') +
      mh.map(m => `<a class="sk-search-row" href="#/league/${m.league}">${logo(m.home.logo, m.home.name)}<span class="tm">${esc(teamName(m.home))} × ${esc(teamName(m.away))}</span><span class="dt">${fmtDay(m.date)} · ${fmtTime(m.date)}</span></a>`).join('') +
      `</div>`;
  }

  function wire(query) {
    document.getElementById('sk-ar').onclick = () => { LANG = 'ar'; render(document.getElementById('sk-q').value); };
    document.getElementById('sk-en').onclick = () => { LANG = 'en'; render(document.getElementById('sk-q').value); };
    const q = document.getElementById('sk-q');
    q.oninput = () => searchBox(q.value);
    if (query) searchBox(query);
    document.querySelectorAll('[data-match]').forEach(el => {
      el.addEventListener('click', ev => {
        if (ev.target.closest('a')) return;
        const id = el.getAttribute('data-match');
        if (EXPANDED.has(id)) EXPANDED.delete(id); else EXPANDED.add(id);
        render(document.getElementById('sk-q').value);
        const n = document.querySelector(`[data-match="${id}"]`);
        if (n && EXPANDED.has(id)) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    });
  }

  async function refreshLive() {
    const next = {};
    for (const l of DATA.leagues.filter(x => x.source === 'espn')) {
      try {
        const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${l.slug}/scoreboard`);
        if (!r.ok) continue;
        const sb = await r.json();
        for (const e of sb.events || []) {
          const comp = (e.competitions || [])[0] || {};
          const st = (e.status && e.status.type) || {};
          const home = (comp.competitors || []).find(c => c.homeAway === 'home') || {};
          const away = (comp.competitors || []).find(c => c.homeAway === 'away') || {};
          next[String(e.id)] = {
            status: st.state, detail: st.shortDetail, completed: !!st.completed,
            minute: e.status && e.status.displayClock && st.state === 'in' ? e.status.displayClock : null,
          };
          if (home.score !== undefined && home.score !== '') next[String(e.id)].homeScore = String(home.score);
          if (away.score !== undefined && away.score !== '') next[String(e.id)].awayScore = String(away.score);
        }
      } catch (e) { /* keep baked */ }
    }
    if (Object.keys(next).length) {
      const changed = JSON.stringify(next) !== JSON.stringify(LIVE);
      LIVE = next;
      if (changed) render(document.getElementById('sk-q') ? document.getElementById('sk-q').value : '');
    }
  }

  window.addEventListener('hashchange', () => { EXPANDED.clear(); render(''); window.scrollTo(0, 0); });

  fetch('data.json').then(r => r.json()).then(d => {
    DATA = d;
    render('');
    refreshLive();
    setInterval(refreshLive, 60000);
  });
})();
