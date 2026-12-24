export type DirectoryGroupId =
  | 'bd-english'
  | 'bd-bengali'
  | 'legal'
  | 'global-pr'
  | 'global-print'
  | 'global-tv'
  | 'global-radio'
  | 'global-digital'
  | 'bd-print'
  | 'bd-tv'
  | 'bd-radio'
  | 'bd-portals';

export interface MediaOutlet {
  name: string;
  medium: string;
  lang: 'en' | 'bn' | 'both' | 'intl';
  langLabel?: string;
  summary: string;
  url: string;
  rssName?: string;
  note?: string;
}

export interface DirectoryGroup {
  id: DirectoryGroupId;
  title: string;
  shortTitle: string;
  description: string;
  outlets: MediaOutlet[];
}

export const MEDIA_DIRECTORY_GROUPS: DirectoryGroup[] = [
  {
    id: 'bd-english',
    title: 'Bangladesh — English Print & Digital Dailies',
    shortTitle: 'BD English',
    description:
      'Best for monitoring domestic court rulings, policy shifts, high-reach press releases, and local current affairs.',
    outlets: [
      {
        name: 'The Daily Star',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'The Daily Star',
        url: 'https://www.thedailystar.net/',
        summary:
          'The leading English daily in Bangladesh; features a dedicated Law & Our Rights section, authoritative editorial analysis, and high credibility for academic citations and PR.',
      },
      {
        name: 'The Business Standard (TBS)',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'The Business Standard',
        url: 'https://www.tbsnews.net/',
        summary:
          'Strong coverage of regulatory law, corporate affairs, governance, and policy developments.',
      },
      {
        name: 'The Financial Express',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'The Financial Express',
        url: 'https://thefinancialexpress.com.bd/',
        summary:
          'Focuses on economic policy, banking regulations, and commercial law.',
      },
      {
        name: 'New Age',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'New Age',
        url: 'https://www.newagebd.net/',
        summary:
          'Known for investigative journalism, human rights reporting, and Supreme Court coverage.',
      },
      {
        name: 'Dhaka Tribune',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'Dhaka Tribune',
        url: 'https://www.dhakatribune.com/',
        summary:
          'Broad coverage of national politics, courts, and international affairs.',
      },
      {
        name: 'Prothom Alo English',
        medium: 'Digital',
        lang: 'en',
        rssName: 'Prothom Alo English',
        url: 'https://en.prothomalo.com/',
        summary:
          "The English digital edition of Bangladesh's most widely read daily.",
      },
      {
        name: 'The Independent',
        medium: 'Print & Digital',
        lang: 'en',
        url: 'https://www.theindependentbd.com/',
        summary: 'English daily covering national news, business, and public policy.',
      },
      {
        name: 'Daily Sun',
        medium: 'Digital-first',
        lang: 'en',
        url: 'https://www.daily-sun.com/',
        summary: 'National English news outlet operating on a digital-first online model.',
        note: 'Ended hard-copy printing in late 2024',
      },
    ],
  },
  {
    id: 'bd-bengali',
    title: 'Bangladesh — Bengali Print & Electronic Media',
    shortTitle: 'BD Bengali',
    description:
      'High-reach national dailies, real-time Bengali portals, international Bengali broadcast, and 24/7 news TV.',
    outlets: [
      {
        name: 'Prothom Alo',
        medium: 'Print & Digital',
        lang: 'bn',
        rssName: 'Prothom Alo',
        url: 'https://www.prothomalo.com/',
        summary:
          'Highest-readership Bengali newspaper; essential for national reach, public discourse, and PR outreach.',
      },
      {
        name: 'The Daily Ittefaq',
        medium: 'Print & Digital',
        lang: 'bn',
        rssName: 'The Daily Ittefaq',
        url: 'https://www.ittefaq.com.bd/',
        summary:
          'Historic national daily with dedicated law, parliament, and national sections plus searchable archives.',
      },
      {
        name: 'Samakal',
        medium: 'Print & Digital',
        lang: 'bn',
        url: 'https://samakal.com/',
        summary: 'Major Bengali broadsheet with strong coverage of court proceedings and administration.',
      },
      {
        name: 'Jugantor',
        medium: 'Print & Digital',
        lang: 'bn',
        rssName: 'Jugantor',
        url: 'https://www.jugantor.com/',
        summary: 'Major Bengali broadsheet with strong coverage of court proceedings and administration.',
      },
      {
        name: 'bdnews24.com',
        medium: 'Digital Portal',
        lang: 'both',
        rssName: 'bdnews24 বাংলা',
        url: 'https://bangla.bdnews24.com/',
        summary:
          'Fast, real-time bilingual/Bengali online news portal ideal for breaking judicial and administrative updates.',
      },
      {
        name: 'Bangla Tribune',
        medium: 'Digital Portal',
        lang: 'bn',
        rssName: 'Bangla Tribune',
        url: 'https://www.banglatribune.com/',
        summary:
          'Fast, real-time Bengali online news portal ideal for breaking judicial and administrative updates.',
      },
      {
        name: 'BBC News বাংলা (BBC Bangla)',
        medium: 'Digital & Audio',
        lang: 'bn',
        rssName: 'BBC News বাংলা',
        url: 'https://www.bbc.com/bengali',
        summary:
          'International editorial standards applied to Bengali-language regional and global news.',
      },
      {
        name: 'Somoy TV',
        medium: 'Broadcast TV & Digital',
        lang: 'bn',
        url: 'https://www.somoynews.tv/',
        summary: 'Leading 24/7 Bengali news and current affairs broadcaster for press briefings and visual coverage.',
      },
      {
        name: 'Independent Television',
        medium: 'Broadcast TV & Digital',
        lang: 'bn',
        url: 'https://www.independent24.com/',
        summary: '24/7 news and current affairs television network for live briefings and field reporting.',
      },
      {
        name: 'Channel i',
        medium: 'Broadcast TV & Digital',
        lang: 'bn',
        url: 'https://www.channelionline.com/',
        summary: 'Prominent Bengali television broadcaster covering national news and current affairs.',
      },
      {
        name: 'Jamuna TV',
        medium: 'Broadcast TV & Digital',
        lang: 'bn',
        url: 'https://www.jamuna.tv/',
        summary: '24/7 Bengali news television channel delivering rapid visual updates and press briefings.',
      },
    ],
  },
  {
    id: 'legal',
    title: 'Global English-Language — Legal, Judicial & Research Focus',
    shortTitle: 'Legal & Judicial',
    description:
      'Best for tracking international law, comparative jurisprudence, cross-border regulation, and academic citations.',
    outlets: [
      {
        name: 'JURIST',
        medium: 'Digital',
        lang: 'en',
        rssName: 'JURIST',
        url: 'https://www.jurist.org/',
        summary:
          'Law-school-based legal news and commentary service hosted at the University of Pittsburgh; links directly to primary judicial decisions and legislation.',
      },
      {
        name: 'Global Legal Monitor (Library of Congress)',
        medium: 'Digital',
        lang: 'en',
        rssName: 'Global Legal Monitor (LOC)',
        url: 'https://www.loc.gov/collections/global-legal-monitor/',
        summary:
          'Authoritative publication covering statutory, regulatory, and judicial developments across jurisdictions worldwide.',
      },
      {
        name: 'Law360',
        medium: 'Digital',
        lang: 'en',
        rssName: 'Law360',
        url: 'https://www.law360.com/',
        summary:
          'Deep coverage of litigation filings, verdicts, regulatory enforcement, and global legal trends.',
      },
      {
        name: 'Bloomberg Law',
        medium: 'Digital',
        lang: 'en',
        url: 'https://news.bloomberglaw.com/',
        summary:
          'Deep coverage of litigation filings, verdicts, regulatory enforcement, and global legal trends.',
      },
      {
        name: 'Justice Info',
        medium: 'Digital',
        lang: 'en',
        rssName: 'Justice Info',
        url: 'https://www.justiceinfo.net/en/',
        summary:
          'Dedicated to international justice, war crimes tribunals, and international courts.',
      },
      {
        name: 'Lexology',
        medium: 'Digital',
        lang: 'en',
        url: 'https://www.lexology.com/',
        summary:
          'Cross-border regulatory updates, legal industry news, and analysis authored by practicing lawyers.',
      },
      {
        name: 'The Global Legal Post',
        medium: 'Digital',
        lang: 'en',
        url: 'https://www.globallegalpost.com/',
        summary:
          'Cross-border regulatory updates, legal industry news, and analysis authored by practicing lawyers.',
      },
      {
        name: 'The Guardian (Law Section)',
        medium: 'Print & Digital',
        lang: 'en',
        rssName: 'The Guardian (Law)',
        url: 'https://www.theguardian.com/law',
        summary:
          'Accessible, high-authority reporting on UK and international judicial rulings, constitutional issues, and human rights.',
      },
    ],
  },
  {
    id: 'global-pr',
    title: 'Global English-Language — General Current Affairs & PR Outreach',
    shortTitle: 'Global PR & Wires',
    description:
      'Best for international press distribution, broad current affairs, and high-trust institutional citations.',
    outlets: [
      {
        name: 'Reuters',
        medium: 'Wire / Digital',
        lang: 'en',
        url: 'https://www.reuters.com/',
        summary: 'Global news distribution, PR syndication, and neutral factual reporting.',
      },
      {
        name: 'Associated Press (AP)',
        medium: 'Wire / Digital',
        lang: 'en',
        url: 'https://apnews.com/',
        summary: 'Worldwide breaking news syndication and primary factual reference.',
      },
      {
        name: 'BBC News',
        medium: 'TV / Radio / Digital',
        lang: 'en',
        rssName: 'BBC News',
        url: 'https://www.bbc.com/news',
        summary: 'Global broadcast reach and general international current affairs.',
      },
      {
        name: 'Al Jazeera English',
        medium: 'TV / Digital',
        lang: 'en',
        rssName: 'Al Jazeera English',
        url: 'https://www.aljazeera.com/',
        summary: 'Strong Global South and South Asian coverage alongside international affairs.',
      },
      {
        name: 'The New York Times',
        medium: 'Print / Digital',
        lang: 'en',
        rssName: 'The New York Times',
        url: 'https://www.nytimes.com/',
        summary: 'In-depth investigative reporting, Supreme Court coverage, and academic citations.',
      },
      {
        name: 'Financial Times',
        medium: 'Print / Digital',
        lang: 'en',
        rssName: 'Financial Times',
        url: 'https://www.ft.com/',
        summary: 'Global regulatory policy, international trade, and institutional analysis.',
      },
    ],
  },
  {
    id: 'bd-print',
    title: 'Bangladesh Print Media (Bangla Dailies & Notable Shifts)',
    shortTitle: 'Print Dailies',
    description:
      'National Bangla newspapers operating across print and online formats, plus notable digital-first transitions.',
    outlets: [
      { name: 'Prothom Alo', medium: 'Bangla Daily', lang: 'bn', rssName: 'Prothom Alo', url: 'https://www.prothomalo.com/', summary: 'National daily & e-paper edition.' },
      { name: 'The Daily Ittefaq', medium: 'Bangla Daily', lang: 'bn', rssName: 'The Daily Ittefaq', url: 'https://www.ittefaq.com.bd/', summary: 'Historic national daily with searchable archives & e-paper.' },
      { name: 'Bangladesh Pratidin', medium: 'Bangla Daily', lang: 'bn', url: 'https://www.bd-pratidin.com/', summary: 'High-circulation national Bengali daily.' },
      { name: 'Kaler Kantho', medium: 'Bangla Daily', lang: 'bn', rssName: 'Kaler Kantho', url: 'https://www.kalerkantho.com/', summary: 'National Bengali daily & e-paper edition.' },
      { name: 'Jugantor', medium: 'Bangla Daily', lang: 'bn', rssName: 'Jugantor', url: 'https://www.jugantor.com/', summary: 'National Bengali broadsheet & e-paper.' },
      { name: 'Samakal', medium: 'Bangla Daily', lang: 'bn', url: 'https://samakal.com/', summary: 'National Bengali broadsheet & e-paper.' },
      { name: 'Daily Naya Diganta', medium: 'Bangla Daily', lang: 'bn', url: 'https://www.dailynayadiganta.com/', summary: 'National Bengali newspaper & online portal.' },
      { name: 'Manab Zamin', medium: 'Bangla Daily', lang: 'bn', url: 'https://mzamin.com/', summary: 'National Bengali daily tabloid.' },
      { name: 'Daily Inqilab', medium: 'Bangla Daily', lang: 'bn', url: 'https://dailyinqilab.com/', summary: 'National Bengali newspaper.' },
      { name: 'Janakantha', medium: 'Bangla Daily', lang: 'bn', url: 'https://www.dailyjanakantha.com/', summary: 'National Bengali daily newspaper.' },
      { name: 'Jaijaidin', medium: 'Bangla Daily', lang: 'bn', url: 'https://www.jaijaidinbd.com/', summary: 'National Bengali daily newspaper.' },
      { name: 'Daily Sangram', medium: 'Bangla Daily', lang: 'bn', url: 'https://dailysangram.com/', summary: 'National Bengali newspaper.' },
      { name: 'Ajker Patrika', medium: 'Bangla Daily', lang: 'bn', url: 'https://www.ajkerpatrika.com/', summary: 'National Bengali daily & digital news portal.' },
      {
        name: 'Bhorer Kagoj',
        medium: 'Digital (Print Halted)',
        lang: 'bn',
        url: 'https://www.bhorerkagoj.com/',
        summary: 'Continues online news operations after print edition shift.',
        note: 'Halted print edition in January 2025; active online',
      },
      {
        name: 'Daily Sun',
        medium: 'Digital-first',
        lang: 'en',
        url: 'https://www.daily-sun.com/',
        summary: 'English daily pivoted to an online/digital-first publishing model.',
        note: 'Ended hard-copy printing in late 2024',
      },
    ],
  },
  {
    id: 'bd-tv',
    title: 'Bangladesh Television (State, News & Hybrid Channels)',
    shortTitle: 'Television',
    description: 'State broadcasters, 24/7 news channels, and general entertainment/hybrid television networks.',
    outlets: [
      { name: 'Bangladesh Television (BTV)', medium: 'State TV', lang: 'bn', url: 'https://www.btv.gov.bd/', summary: 'National state television broadcaster.' },
      { name: 'BTV News', medium: 'State News TV', lang: 'bn', url: 'https://www.btv.gov.bd/', summary: 'State news television service.' },
      { name: 'BTV World', medium: 'State International TV', lang: 'both', url: 'https://www.btv.gov.bd/', summary: 'International satellite feed of Bangladesh Television.' },
      { name: 'Sangsad Bangladesh Television', medium: 'State Parliamentary TV', lang: 'bn', url: 'https://www.parliament.gov.bd/', summary: 'Live parliamentary proceedings and legislative coverage.' },
      { name: 'ATN News', medium: '24/7 News TV', lang: 'bn', url: 'https://www.atnnewstv.com/', summary: '24/7 Bengali news television channel.' },
      { name: 'Somoy TV', medium: '24/7 News TV', lang: 'bn', url: 'https://www.somoynews.tv/', summary: 'Leading 24/7 Bengali news broadcaster.' },
      { name: 'Independent Television', medium: '24/7 News TV', lang: 'bn', url: 'https://www.independent24.com/', summary: '24/7 news and current affairs broadcaster.' },
      { name: 'Jamuna TV', medium: '24/7 News TV', lang: 'bn', url: 'https://www.jamuna.tv/', summary: '24/7 breaking news and investigative television.' },
      { name: 'Channel 24', medium: '24/7 News TV', lang: 'bn', url: 'https://www.channel24bd.tv/', summary: '24/7 news, business, and current affairs channel.' },
      { name: 'Ekattor TV', medium: '24/7 News TV', lang: 'bn', url: 'https://ekattor.tv/', summary: '24/7 Bengali news and talk-show television.' },
      { name: 'DBC News', medium: '24/7 News TV', lang: 'bn', url: 'https://dbcnews.tv/', summary: '24/7 Bengali news television network.' },
      { name: 'News24', medium: '24/7 News TV', lang: 'bn', url: 'https://www.news24bd.tv/', summary: '24/7 national news broadcaster.' },
      { name: 'Channel i', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.channelionline.com/', summary: 'News, current affairs, and cultural programming.' },
      { name: 'NTV', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.ntvbd.com/', summary: 'General entertainment and national news channel.' },
      { name: 'RTV', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.rtvonline.com/', summary: 'General entertainment and news television.' },
      { name: 'Ekushey Television (Etv)', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.ekushey-tv.com/', summary: 'Private terrestrial/satellite news & entertainment channel.' },
      { name: 'Banglavision', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.bvnews24.com/', summary: 'General entertainment and news broadcaster.' },
      { name: 'Desh TV', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.desh.tv/', summary: 'News, business, and entertainment television.' },
      { name: 'Maasranga Television', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.maasranga.tv/', summary: 'General entertainment, sports, and news TV.' },
      { name: 'Boishakhi Television', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.boishakhionline.com/', summary: 'General entertainment and news broadcaster.' },
      { name: 'ATN Bangla', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.atnbangla.tv/', summary: 'General entertainment and news satellite TV.' },
      { name: 'GTV', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://gazitv.com/', summary: 'General entertainment, sports, and news channel.' },
      { name: 'Mohona Television', medium: 'Hybrid / General TV', lang: 'bn', url: 'https://www.mohona.tv/', summary: 'General entertainment and news channel.' },
      { name: 'Gaan Bangla', medium: 'Entertainment TV', lang: 'bn', url: 'https://www.gaanbangla.tv/', summary: 'Music and entertainment television channel.' },
    ],
  },
  {
    id: 'bd-radio',
    title: 'Bangladesh Radio (Public & FM Stations)',
    shortTitle: 'Radio & FM',
    description: 'Public broadcasting and leading FM radio stations across Bangladesh.',
    outlets: [
      { name: 'Bangladesh Betar', medium: 'Public Radio', lang: 'both', url: 'https://www.betar.gov.bd/', summary: 'State-owned national public radio broadcaster.' },
      { name: 'ABC Radio', medium: 'FM Radio', lang: 'bn', url: 'https://www.abcradio.fm/', summary: 'News, music, and talk FM radio station.' },
      { name: 'Radio Foorti', medium: 'FM Radio', lang: 'bn', url: 'https://www.radiofoorti.fm/', summary: 'Popular youth and music FM station.' },
      { name: 'Radio Today', medium: 'FM Radio', lang: 'bn', url: 'https://www.radiotoday.fm/', summary: '24/7 news, traffic, and entertainment FM station.' },
      { name: 'Radio Shadhin', medium: 'FM Radio', lang: 'bn', url: 'https://radioshadhin.fm/', summary: 'Contemporary music and lifestyle FM station.' },
      { name: 'Radio Next', medium: 'FM Radio', lang: 'bn', url: 'https://www.google.com/search?q=Radio+Next+93.2+FM+Bangladesh', summary: '93.2 FM radio station in Dhaka.' },
      { name: 'Radio Metrowave', medium: 'FM Radio', lang: 'bn', url: 'https://www.google.com/search?q=Radio+Metrowave+Bangladesh', summary: 'Dhaka metropolitan FM broadcast station.' },
      { name: 'Radio Ekattor', medium: 'FM Radio', lang: 'bn', url: 'https://www.google.com/search?q=Radio+Ekattor+98.4+FM+Bangladesh', summary: '98.4 FM music and culture radio station.' },
      { name: 'Radio Edge', medium: 'FM Radio', lang: 'bn', url: 'https://www.google.com/search?q=Radio+Edge+95.6+FM+Bangladesh', summary: '95.6 FM music and entertainment station.' },
      { name: 'Colours FM', medium: 'FM Radio', lang: 'bn', url: 'https://www.coloursfm.com/', summary: '101.6 FM radio broadcasting music and talk shows.' },
      { name: 'Spice FM', medium: 'FM Radio', lang: 'bn', url: 'https://www.spicefm.com.bd/', summary: '96.4 FM music and lifestyle station.' },
    ],
  },
  {
    id: 'bd-portals',
    title: 'Online & E-Paper Portals',
    shortTitle: 'Online & E-Paper',
    description: 'Digital-native news portals and e-paper editions run by major Bangladesh national dailies.',
    outlets: [
      { name: 'bdnews24.com', medium: 'Digital-native Portal', lang: 'both', rssName: 'bdnews24', url: 'https://bdnews24.com/', summary: 'Bilingual real-time breaking news portal.' },
      { name: 'Banglanews24.com', medium: 'Digital-native Portal', lang: 'both', url: 'https://www.banglanews24.com/', summary: '24/7 bilingual online news portal.' },
      { name: 'Bangla Tribune', medium: 'Digital-native Portal', lang: 'bn', rssName: 'Bangla Tribune', url: 'https://www.banglatribune.com/', summary: 'Real-time Bengali digital newsroom.' },
      { name: 'Prothom Alo E-Paper', medium: 'E-Paper Edition', lang: 'bn', url: 'https://epaper.prothomalo.com/', summary: 'Digital facsimile edition of Prothom Alo print newspaper.' },
      { name: 'Ittefaq E-Paper', medium: 'E-Paper Edition', lang: 'bn', url: 'https://epaper.ittefaq.com.bd/', summary: 'Digital e-paper edition of The Daily Ittefaq.' },
      { name: 'Jugantor E-Paper', medium: 'E-Paper Edition', lang: 'bn', url: 'https://epaper.jugantor.com/', summary: 'Digital e-paper edition of Jugantor.' },
      { name: 'Samakal E-Paper', medium: 'E-Paper Edition', lang: 'bn', url: 'https://epaper.samakal.com/', summary: 'Digital e-paper edition of Samakal.' },
      { name: 'Kaler Kantho E-Paper', medium: 'E-Paper Edition', lang: 'bn', url: 'https://www.ekalerkantho.com/', summary: 'Digital e-paper edition of Kaler Kantho.' },
    ],
  },
  {
    id: 'global-print',
    title: 'Global Print Media (Major Newspapers)',
    shortTitle: 'Global Print',
    description:
      'High-circulation national and international newspapers operating across hybrid print and digital formats.',
    outlets: [
      {
        name: 'Yomiuri Shimbun',
        medium: 'Print & Digital · Japan',
        lang: 'intl',
        langLabel: 'Japanese & English',
        rssName: 'Yomiuri Shimbun',
        url: 'https://japannews.yomiuri.co.jp/',
        summary: "One of the world's highest-circulation daily newspapers by audited print sales.",
      },
      {
        name: 'Asahi Shimbun',
        medium: 'Print & Digital · Japan',
        lang: 'intl',
        langLabel: 'Japanese & English',
        url: 'https://www.asahi.com/ajw/',
        summary: 'A major national Japanese broadsheet with an international English digital edition.',
      },
      {
        name: 'Dainik Bhaskar',
        medium: 'Print & Digital · India',
        lang: 'intl',
        langLabel: 'Hindi',
        url: 'https://www.bhaskar.com/',
        summary: 'A leading Hindi-language daily newspaper.',
      },
      {
        name: "People's Daily",
        medium: 'Print & Digital · China',
        lang: 'intl',
        langLabel: 'Chinese & English',
        url: 'https://en.people.cn/',
        summary: 'Flagship state-affiliated newspaper with wide domestic and overseas distribution.',
      },
      {
        name: 'Dainik Jagran',
        medium: 'Print & Digital · India',
        lang: 'intl',
        langLabel: 'Hindi',
        url: 'https://www.jagran.com/',
        summary: 'High-circulation Hindi daily newspaper covering national and regional affairs.',
      },
      {
        name: 'Ouest-France',
        medium: 'Print & Digital · France',
        lang: 'intl',
        langLabel: 'French',
        url: 'https://www.ouest-france.fr/',
        summary: 'Major regional-to-national French daily including paid digital editions in circulation counts.',
      },
      {
        name: 'Daily Mail',
        medium: 'Print & Digital · UK',
        lang: 'en',
        rssName: 'Daily Mail',
        url: 'https://www.dailymail.co.uk/',
        summary: 'Long-running British tabloid newspaper with extensive global online readership.',
      },
      {
        name: 'The Wall Street Journal',
        medium: 'Print & Digital · US',
        lang: 'en',
        rssName: 'The Wall Street Journal',
        url: 'https://www.wsj.com/',
        summary: 'Business and financial daily with a large digital subscriber base alongside print.',
      },
      {
        name: 'The New York Times',
        medium: 'Print & Digital · US',
        lang: 'en',
        rssName: 'The New York Times',
        url: 'https://www.nytimes.com/',
        summary: 'Global newspaper whose digital-only subscriber base far exceeds its print circulation.',
      },
      {
        name: 'The Guardian',
        medium: 'Print & Digital · UK',
        lang: 'en',
        rssName: 'The Guardian (World)',
        url: 'https://www.theguardian.com/international',
        summary: 'International newspaper known for broad digital and print reach.',
      },
    ],
  },
  {
    id: 'global-tv',
    title: 'Global Electronic Media — Television & Broadcast Networks',
    shortTitle: 'Global TV',
    description:
      'Major international public, cable, and broadcast television news networks with large digital reach.',
    outlets: [
      {
        name: 'BBC News',
        medium: 'TV, Radio & Digital · UK',
        lang: 'en',
        rssName: 'BBC News',
        url: 'https://www.bbc.com/news',
        summary: 'Public broadcaster operating international TV, radio, and digital services.',
      },
      {
        name: 'Al Jazeera',
        medium: 'TV & Digital · Qatar',
        lang: 'intl',
        langLabel: 'English & Arabic',
        rssName: 'Al Jazeera English',
        url: 'https://www.aljazeera.com/',
        summary: 'International television network with English and Arabic channels.',
      },
      {
        name: 'TRT World',
        medium: 'TV & Digital · Turkey',
        lang: 'en',
        rssName: 'TRT World',
        url: 'https://www.trtworld.com/',
        summary: 'International broadcast news operation covering global politics and current affairs.',
      },
      {
        name: 'TRT Haber',
        medium: 'TV & Digital · Turkey',
        lang: 'intl',
        langLabel: 'Turkish',
        url: 'https://www.trthaber.com/',
        summary: 'Domestic Turkish public broadcast news network.',
      },
      {
        name: 'i24NEWS',
        medium: 'TV & Digital · Israel/France',
        lang: 'intl',
        langLabel: 'Multilingual',
        url: 'https://www.i24news.tv/en',
        summary: 'Multilingual international news channel.',
      },
      {
        name: 'FOX News',
        medium: 'Cable TV & Digital · US',
        lang: 'en',
        rssName: 'FOX News',
        url: 'https://www.foxnews.com/',
        summary: 'Major cable news broadcaster with a large web presence.',
      },
      {
        name: 'NBC News',
        medium: 'Broadcast TV & Digital · US',
        lang: 'en',
        rssName: 'NBC News',
        url: 'https://www.nbcnews.com/',
        summary: 'Major broadcast news network with massive online traffic.',
      },
      {
        name: 'CBS News',
        medium: 'Broadcast TV & Digital · US',
        lang: 'en',
        rssName: 'CBS News',
        url: 'https://www.cbsnews.com/',
        summary: 'Major broadcast and streaming news network.',
      },
      {
        name: 'CNN',
        medium: 'Cable TV & Digital · US',
        lang: 'en',
        rssName: 'CNN',
        url: 'https://edition.cnn.com/',
        summary: 'Global cable news network with round-the-clock digital coverage.',
      },
    ],
  },
  {
    id: 'global-radio',
    title: 'Global Radio & Audio Networks',
    shortTitle: 'Global Radio',
    description: 'Public radio and international audio journalism networks with digital syndication.',
    outlets: [
      {
        name: 'BBC Radio & World Service',
        medium: 'Radio, Audio & Web · UK',
        lang: 'en',
        rssName: 'BBC News',
        url: 'https://www.bbc.co.uk/sounds',
        summary: 'Global radio programming alongside TV and web.',
      },
      {
        name: 'NPR',
        medium: 'Public Radio & Digital · US',
        lang: 'en',
        rssName: 'NPR',
        url: 'https://www.npr.org/',
        summary: 'Public radio network with extensive digital syndication.',
      },
    ],
  },
  {
    id: 'global-digital',
    title: 'Global Digital & Wire Services',
    shortTitle: 'Digital & Wires',
    description:
      'International wire agencies, multilingual digital newsrooms, and global business magazines.',
    outlets: [
      {
        name: 'Reuters',
        medium: 'Wire & Digital · UK',
        lang: 'en',
        url: 'https://www.reuters.com/',
        summary: 'Global news agency and digital news outlet.',
      },
      {
        name: 'Associated Press (AP)',
        medium: 'Wire & Digital · US',
        lang: 'en',
        url: 'https://apnews.com/',
        summary: 'International wire service powering print, broadcast, and online outlets.',
      },
      {
        name: 'El País',
        medium: 'Print & Digital · Spain',
        lang: 'intl',
        langLabel: 'Spanish & English',
        rssName: 'El País',
        url: 'https://english.elpais.com/',
        summary: 'Major Spanish-language digital and print news brand with an English edition.',
      },
      {
        name: 'Forbes',
        medium: 'Print & Digital · US',
        lang: 'en',
        rssName: 'Forbes',
        url: 'https://www.forbes.com/',
        summary: 'Business and finance publication with heavy digital readership.',
      },
      {
        name: 'Time Magazine',
        medium: 'Print & Digital · US',
        lang: 'en',
        rssName: 'Time Magazine',
        url: 'https://time.com/',
        summary: 'Long-standing magazine brand operating across print and digital.',
      },
    ],
  },
];
