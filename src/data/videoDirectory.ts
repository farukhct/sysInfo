export type VideoCategoryId =
  | 'bd-live'
  | 'global-live'
  | 'visual-news'
  | 'learning'
  | 'tech-ai'
  | 'entertainment'
  | 'analysis'
  | 'films'
  | 'art-lifestyle';

export interface VideoSource {
  name: string;
  region: 'Bangladesh' | 'Global';
  groupLabel?: string;
  desks: string;
  url: string;
  searchQuery?: string;
  channelId?: string;
  note?: string;
}

export interface VideoCategory {
  id: VideoCategoryId;
  title: string;
  shortTitle: string;
  description: string;
  sources: VideoSource[];
}

export const VIDEO_CATEGORIES: VideoCategory[] = [
  {
    id: 'bd-live',
    title: 'Bangladesh Live Streams & Video Desks',
    shortTitle: 'BD Live Desks',
    description:
      'Primary 24/7 YouTube live streams, bulletins, investigative desks, and multimedia news packages from Bangladesh.',
    sources: [
      {
        name: 'Somoy TV',
        region: 'Bangladesh',
        desks: 'Somoy Digital (fast breaking clips), Somoy Bulletin (full hourly broadcasts), and dedicated political/economy playlists.',
        url: 'https://www.youtube.com/@SomoyNewsTV/streams',
        searchQuery: 'Somoy TV live Bangladesh news',
        note: '24/7 Live',
      },
      {
        name: 'Jamuna TV',
        region: 'Bangladesh',
        desks: 'Split into focused sub-channels: Jamuna TV Bulletins (@jamunatvfullbulletin), Jamuna Sports (@jamunasport), and investigative/expatriate segments.',
        url: 'https://www.youtube.com/@JamunaTVbd/streams',
        searchQuery: 'Jamuna TV live Bangladesh news',
        note: 'Live Streams',
      },
      {
        name: 'Independent TV',
        region: 'Bangladesh',
        desks: 'Features Taalash (flagship investigative reporting desk), Independent News (4 PM, 7 PM, 9 PM bulletins), and live press briefings.',
        url: 'https://www.youtube.com/@IndependentTelevision',
        searchQuery: 'Independent Television Bangladesh live news Taalash',
      },
      {
        name: 'Channel 24',
        region: 'Bangladesh',
        desks: 'Continuous 24/7 broadcast feed alongside rapid-turnaround political, business, and live event clips.',
        url: 'https://www.youtube.com/@channel24digital/streams',
        searchQuery: 'Channel 24 Bangladesh live news',
        note: '24/7 Live',
      },
      {
        name: 'BBC News বাংলা',
        region: 'Bangladesh',
        desks: 'Focuses on BBC Probaho (analytical video reports), Bangladesh Trending, and short-form video explainers rather than a 24/7 TV stream.',
        url: 'https://www.youtube.com/@BBCNewsBangla',
        searchQuery: 'BBC News Bangla Probaho Bangladesh Trending',
      },
      {
        name: 'Prothom Alo & The Daily Star',
        region: 'Bangladesh',
        desks: 'Multimedia & Explainer Desks producing studio talk shows, on-the-ground video packages, and English-language visual features.',
        url: 'https://www.youtube.com/results?search_query=%40ProthomAlo+OR+%40TheDailyStar',
        searchQuery: '@ProthomAlo @TheDailyStar multimedia video explainer',
      },
    ],
  },
  {
    id: 'global-live',
    title: 'Global Live Streams & Visual Desks',
    shortTitle: 'Global Live Desks',
    description:
      'International 24/7 news streams, investigative documentary units, forensic video desks, and raw press event feeds.',
    sources: [
      {
        name: 'Al Jazeera English',
        region: 'Global',
        desks: 'Fault Lines & 101 East (investigative documentaries), Start Here (visual explainers), and live global bureau feeds.',
        url: 'https://www.youtube.com/@aljazeeraenglish/streams',
        searchQuery: 'Al Jazeera English Live Fault Lines 101 East',
        channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg',
        note: '24/7 Live',
      },
      {
        name: 'DW News',
        region: 'Global',
        desks: 'Mapped Out (geopolitics/data), Business Beyond (global economy), and DW Documentary (@DWDocumentary).',
        url: 'https://www.youtube.com/@dwnews/streams',
        searchQuery: 'DW News live TV Mapped Out Business Beyond',
        channelId: 'UCknLrEdhRCp1aegoMqRaCZg',
        note: 'DW Live TV',
      },
      {
        name: 'France 24 English',
        region: 'Global',
        desks: 'Reporters (long-form field reports), À propos (daily deep-dive analysis), and multilingual feeds (French, Arabic, Spanish).',
        url: 'https://www.youtube.com/@FRANCE24English/streams',
        searchQuery: 'FRANCE 24 English live news Reporters',
        channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg',
        note: '24/7 Live',
      },
      {
        name: 'BBC News',
        region: 'Global',
        desks: 'BBC Verify (open-source visual forensics & fact-checking), BBC InDepth, and World of Business.',
        url: 'https://www.bbc.com/news/live',
        searchQuery: 'BBC News Verify InDepth World of Business',
        note: 'Direct Live Page',
      },
      {
        name: 'Reuters & AP',
        region: 'Global',
        desks: 'Raw Feed & Live Events Desks streaming unedited press conferences, parliament sessions, and breaking global footage.',
        url: 'https://www.youtube.com/results?search_query=Reuters+OR+Associated+Press+live',
        searchQuery: 'Reuters Associated Press live press conference',
      },
      {
        name: 'The New York Times',
        region: 'Global',
        desks: 'Visual Investigations Desk (frame-by-frame forensic video journalism) and Op-Docs (short documentaries).',
        url: 'https://www.youtube.com/@nytimes',
        searchQuery: 'New York Times Visual Investigations Op-Docs',
        channelId: 'UCqnbDFdCpuN8CMEg0VuEBqA',
      },
    ],
  },
  {
    id: 'visual-news',
    title: 'Visual News & Photo Agencies',
    shortTitle: 'Visual News',
    description:
      '24/7 television channels, video-first digital portals, international wire hubs, and photo/data journalism agencies.',
    sources: [
      {
        name: 'Somoy TV',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: '24/7 private news channel with heavy digital/YouTube video clips and analytical coverage.',
        url: 'https://www.somoynews.tv/',
        searchQuery: 'Somoy TV Bangladesh news',
      },
      {
        name: 'Independent TV',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: 'Satellite news broadcaster with strong live-stream and social video programming.',
        url: 'https://www.independent24.com/',
        searchQuery: 'Independent TV Bangladesh news',
      },
      {
        name: 'Channel 24',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: 'Widely watched news channel with active mobile/app and digital video reach.',
        url: 'https://www.channel24bd.tv/',
        searchQuery: 'Channel 24 Bangladesh',
      },
      {
        name: 'NTV',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: 'General/news satellite broadcaster with continuous online video streams and archives.',
        url: 'https://www.ntvbd.com/',
        searchQuery: 'NTV news Bangladesh',
      },
      {
        name: 'Jamuna TV, DBC News, ATN News, News24 & BTV',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: 'Core domestic television outlets for bulletins, debates, and live coverage.',
        url: 'https://www.youtube.com/results?search_query=Bangladesh+live+TV+news+Jamuna+DBC+ATN+News24+BTV',
        searchQuery: 'Bangladesh news bulletin Jamuna DBC ATN News24 BTV',
      },
      {
        name: 'Channel i, Banglavision, RTV & Desh TV',
        region: 'Bangladesh',
        groupLabel: 'TV & Video News Channels',
        desks: 'Hybrid broadcasters mixing news bulletins with cultural and current-affairs video.',
        url: 'https://www.youtube.com/results?search_query=Channel+i+Banglavision+RTV+Desh+TV+news',
        searchQuery: 'Channel i Banglavision RTV Desh TV',
      },
      {
        name: 'bdnews24.com & Banglanews24',
        region: 'Bangladesh',
        groupLabel: 'Multimedia & Photo-Driven',
        desks: 'Digital-first portals pairing real-time updates with photo/video packages.',
        url: 'https://bdnews24.com/',
        searchQuery: 'bdnews24 banglanews24 video',
      },
      {
        name: 'Prothom Alo, The Daily Star & Dhaka Tribune',
        region: 'Bangladesh',
        groupLabel: 'Multimedia & Photo-Driven',
        desks: 'Major newspaper-backed sites publishing substantial video explainers, live blogs, and visual reporting.',
        url: 'https://www.thedailystar.net/multimedia',
        searchQuery: 'Prothom Alo Daily Star Dhaka Tribune video explainer',
      },
      {
        name: 'Drik Picture Library',
        region: 'Bangladesh',
        groupLabel: 'Multimedia & Photo-Driven',
        desks: 'Notable Dhaka-based photography and visual archive/agency.',
        url: 'https://drik.net/',
        searchQuery: 'Drik Picture Library Dhaka photography',
      },
      {
        name: 'BBC World News & CNN International',
        region: 'Global',
        groupLabel: '24/7 International Broadcast',
        desks: 'Global TV, streaming, breaking-news television, and visual explainers.',
        url: 'https://edition.cnn.com/live-tv',
        searchQuery: 'BBC News CNN International breaking news',
      },
      {
        name: 'Sky News & CGTN',
        region: 'Global',
        groupLabel: '24/7 International Broadcast',
        desks: 'Round-the-clock television and mobile-video news feeds.',
        url: 'https://www.youtube.com/@SkyNews/streams',
        searchQuery: 'Sky News live CGTN news',
        channelId: 'UCoMdktPbSTixAyNGwb-UYkQ',
      },
      {
        name: 'Reuters TV, AP Video Hub & AFP',
        region: 'Global',
        groupLabel: 'Visual Wires & Photo Agencies',
        desks: 'Primary global photo and video wire feeds used by newsrooms worldwide.',
        url: 'https://newsroom.ap.org/',
        searchQuery: 'Reuters AFP AP video news',
      },
      {
        name: 'The Washington Post, National Geographic & Vox',
        region: 'Global',
        groupLabel: 'Data & Photo Journalism',
        desks: 'Feature-driven visual reporting, mapping, video essays, and explainers.',
        url: 'https://www.youtube.com/@Vox',
        searchQuery: 'Vox National Geographic Washington Post visual explainer',
        channelId: 'UCLXo7UDZvByw2ixzpQCufnA',
      },
    ],
  },
  {
    id: 'learning',
    title: 'Learning & Education',
    shortTitle: 'Learning',
    description:
      'Academic lessons, software engineering, IELTS, science deep-dives, and productivity systems.',
    sources: [
      {
        name: 'Ayman Sadiq & 10 Minute School',
        region: 'Bangladesh',
        desks: 'Covers academic lessons, career development, soft skills, and productivity.',
        url: 'https://www.youtube.com/@10MinuteSchoolMain',
        searchQuery: '10 Minute School Ayman Sadiq',
      },
      {
        name: 'Learn with Sumit & Programming Hero (Jhankar Mahbub)',
        region: 'Bangladesh',
        desks: 'Popular hubs for web development, software engineering, and tech career guidance in Bengali.',
        url: 'https://www.youtube.com/@LearnwithSumit',
        searchQuery: 'Learn with Sumit Programming Hero Jhankar Mahbub',
      },
      {
        name: 'Munzereen Shahid',
        region: 'Bangladesh',
        desks: 'Focuses on English communication, IELTS preparation, and professional development.',
        url: 'https://www.youtube.com/@MunzereenShahid',
        searchQuery: 'Munzereen Shahid English IELTS',
      },
      {
        name: 'Veritasium & Kurzgesagt – In a Nutshell',
        region: 'Global',
        desks: 'Deep-dive science, physics, and animated explainers on complex topics.',
        url: 'https://www.youtube.com/@veritasium',
        searchQuery: 'Veritasium Kurzgesagt science explainer',
        channelId: 'UCHnyfMqiRRG1u-2MsSQLbXA',
      },
      {
        name: 'Ali Abdaal',
        region: 'Global',
        desks: 'Evidence-based productivity, study systems, and creator economy insights.',
        url: 'https://www.youtube.com/@aliabdaal',
        searchQuery: 'Ali Abdaal productivity study',
        channelId: 'UCoOae5nYA7VqaXzerajD0lg',
      },
    ],
  },
  {
    id: 'tech-ai',
    title: 'Technology & AI',
    shortTitle: 'Tech & AI',
    description:
      'Hardware reviews, local gadget markets, cybersecurity tutorials, coding news, and AI workflow demos.',
    sources: [
      {
        name: 'SamZone & ATC (Android ToTo Company)',
        region: 'Bangladesh',
        desks: 'Leading consumer electronics, smartphone reviews, and local gadget market breakdowns.',
        url: 'https://www.youtube.com/@SamZone',
        searchQuery: 'SamZone ATC Android ToTo Company review',
      },
      {
        name: 'Sohag360',
        region: 'Bangladesh',
        desks: 'Practical tech tutorials, digital security tips, and software guides.',
        url: 'https://www.youtube.com/@Sohag360',
        searchQuery: 'Sohag360 tech tutorial Bangladesh',
      },
      {
        name: 'Bisal Chowdhury & Obidur Rahman Robin',
        region: 'Bangladesh',
        desks: 'Emerging AI & prompt creators focused on short-form AI tool demos and prompt workflows.',
        url: 'https://www.youtube.com/results?search_query=Bisal+Chowdhury+OR+Obidur+Rahman+Robin+AI',
        searchQuery: 'Bisal Chowdhury Obidur Rahman Robin AI prompts',
      },
      {
        name: 'Marques Brownlee (MKBHD)',
        region: 'Global',
        desks: 'High-production hardware reviews, EVs, and tech industry commentary.',
        url: 'https://www.youtube.com/@mkbhd',
        searchQuery: 'MKBHD Marques Brownlee tech review',
        channelId: 'UCBJycsmduvYEL83R_U4JriQ',
      },
      {
        name: 'Fireship & Two Minute Papers',
        region: 'Global',
        desks: 'Fast-paced developer news, coding tutorials, and AI research breakthroughs.',
        url: 'https://www.youtube.com/@Fireship',
        searchQuery: 'Fireship Two Minute Papers AI',
        channelId: 'UCsBjURrPoezykLs9EqgamOA',
      },
    ],
  },
  {
    id: 'entertainment',
    title: 'Fun, Vlogs & Entertainment',
    shortTitle: 'Entertainment',
    description:
      'Comedy vlogs, food and travel adventures, youth dramas, engineering builds, and stunt entertainment.',
    sources: [
      {
        name: 'Rakib Hossain',
        region: 'Bangladesh',
        desks: "Bangladesh's most-subscribed individual creator, known for high-energy comedy vlogs, challenges, and skits.",
        url: 'https://www.youtube.com/@RakibHossainvlogs',
        searchQuery: 'Rakib Hossain vlog Bangladesh',
      },
      {
        name: 'Rafsan TheChotoBhai (Iftekhar Rafsan)',
        region: 'Bangladesh',
        desks: 'Popular food reviews, travel vlogs, and lifestyle collaborations.',
        url: 'https://www.youtube.com/@RafsanTheChotoBhai',
        searchQuery: 'Rafsan TheChotoBhai food travel vlog',
      },
      {
        name: 'Prank King Entertainment',
        region: 'Bangladesh',
        desks: 'Comedy dramas, youth-oriented series (like School Gang), and viral music videos.',
        url: 'https://www.youtube.com/@PrankKingEntertainment',
        searchQuery: 'Prank King Entertainment School Gang',
      },
      {
        name: 'MrBeast',
        region: 'Global',
        desks: 'Large-scale stunt challenges, philanthropy, and high-retention entertainment.',
        url: 'https://www.youtube.com/@MrBeast',
        searchQuery: 'MrBeast latest video',
        channelId: 'UCX6OQ3DkcsbYNE6H8uQQuVA',
      },
      {
        name: 'Mark Rober',
        region: 'Global',
        desks: 'Engineering-driven builds, science pranks, and creative problem-solving.',
        url: 'https://www.youtube.com/@MarkRober',
        searchQuery: 'Mark Rober engineering science',
        channelId: 'UCY1kMZp36IQSyNx_9h4mpCg',
      },
    ],
  },
  {
    id: 'analysis',
    title: 'Independent News, Analysis & Explainers',
    shortTitle: 'Analysis',
    description:
      'Political commentary, analytical video essays, map-driven geopolitics, and concise global briefings.',
    sources: [
      {
        name: 'Pinaki Bhattacharya & Elias Hossain',
        region: 'Bangladesh',
        desks: 'High-engagement political commentary and investigative opinion pieces.',
        url: 'https://www.youtube.com/results?search_query=Pinaki+Bhattacharya+OR+Elias+Hossain',
        searchQuery: 'Pinaki Bhattacharya Elias Hossain Bangladesh analysis',
      },
      {
        name: 'Enayet Chowdhury',
        region: 'Bangladesh',
        desks: 'Analytical video essays covering current affairs, economics, and social issues in Bangladesh.',
        url: 'https://www.youtube.com/@EnayetChowdhury',
        searchQuery: 'Enayet Chowdhury Bangladesh analysis',
      },
      {
        name: 'Johnny Harris & Cleo Abram',
        region: 'Global',
        desks: 'Visual journalism, map-driven geopolitics, and optimistic tech/science reporting.',
        url: 'https://www.youtube.com/@johnnyharris',
        searchQuery: 'Johnny Harris Cleo Abram visual journalism',
        channelId: 'UCmGSJVG3mCRXVOP4yZrU1Dw',
      },
      {
        name: 'TLDR News Global',
        region: 'Global',
        desks: 'Concise daily breakdowns of international politics and world events.',
        url: 'https://www.youtube.com/@TLDRnewsGLOBAL',
        searchQuery: 'TLDR News Global world politics',
      },
    ],
  },
  {
    id: 'films',
    title: 'Films, Drama & Storytelling',
    shortTitle: 'Films & Drama',
    description:
      'Bangla natoks, OTT film reviews, VFX breakdowns, cinematography analysis, and storytelling essays.',
    sources: [
      {
        name: 'Bongo BD & CMV (Central Music and Video)',
        region: 'Bangladesh',
        desks: 'Major hubs for full-length Bangla Natoks, telefilms, and web series.',
        url: 'https://www.youtube.com/@BongoBD',
        searchQuery: 'Bongo BD CMV Bangla Natok',
      },
      {
        name: 'Rakaet / Bangla Cinema Reviewers',
        region: 'Bangladesh',
        desks: 'Creators breaking down Dhallywood releases, OTT series (Chorki, Hoichoi), and film easter eggs.',
        url: 'https://www.youtube.com/results?search_query=Bangla+cinema+review+Chorki+Hoichoi+Dhallywood',
        searchQuery: 'Bangla cinema review Chorki Hoichoi',
      },
      {
        name: 'Corridor Crew',
        region: 'Global',
        desks: 'VFX artists reacting to and breaking down Hollywood movie effects and stunts.',
        url: 'https://www.youtube.com/@CorridorCrew',
        searchQuery: 'Corridor Crew VFX Artists React',
        channelId: 'UCSpFnDQr88xCZ80N-X7t0nQ',
      },
      {
        name: 'Nerdwriter1 & Every Frame a Painting',
        region: 'Global',
        desks: 'Deep-dive video essays on cinematography, film editing, and storytelling craft.',
        url: 'https://www.youtube.com/@Nerdwriter1',
        searchQuery: 'Nerdwriter1 Every Frame a Painting',
        channelId: 'UCJkMlOu7faDgqh4PfzbpLdg',
      },
    ],
  },
  {
    id: 'art-lifestyle',
    title: 'Art, Craft & Lifestyle',
    shortTitle: 'Art & Lifestyle',
    description: 'High-reach visual DIY, sketching, drawing tutorials, and creative lifestyle channels.',
    sources: [
      {
        name: 'Tonni Art and Craft',
        region: 'Bangladesh',
        desks: 'One of the largest Bangladesh channels globally, attracting millions of viewers with visual DIY crafts.',
        url: 'https://www.youtube.com/@Tonniartandcraft',
        searchQuery: 'Tonni Art and Craft DIY',
      },
      {
        name: 'Farjana Drawing Academy',
        region: 'Bangladesh',
        desks: 'Among the top 10 largest channels in Bangladesh globally, specializing in sketching and drawing tutorials.',
        url: 'https://www.youtube.com/@FarjanaDrawingAcademy',
        searchQuery: 'Farjana Drawing Academy sketching',
      },
    ],
  },
];

export const LIVE_FEED_MONITORING_TIPS = [
  {
    title: 'Bypassing Regional Locks',
    body: 'Some global YouTube live streams (such as BBC News or certain CNN/Sky feeds) restrict 24/7 YouTube playback by region. Using the broadcasters’ direct web players (like the BBC News Live Page or DW Live TV) usually resolves playback blocks.',
  },
  {
    title: 'Tracking Live Events in Bangladesh',
    body: 'For unscheduled press conferences, High Court briefings, or political speeches in Dhaka, Jamuna TV, Somoy TV, and Channel 24 consistently spin up separate concurrent YouTube live streams alongside their main 24/7 TV feed.',
  },
];

export const DEFAULT_TRENDING_FEEDS = [
  { id: 'UCNye-wNBqNL5ZzHSJj3l8Bg', name: 'Al Jazeera English', topic: 'Global News' },
  { id: 'UCknLrEdhRCp1aegoMqRaCZg', name: 'DW News', topic: 'Global News' },
  { id: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', name: 'France 24 English', topic: 'Global News' },
  { id: 'UCBJycsmduvYEL83R_U4JriQ', name: 'MKBHD', topic: 'Tech & AI' },
  { id: 'UCHnyfMqiRRG1u-2MsSQLbXA', name: 'Veritasium', topic: 'Learning' },
  { id: 'UCsBjURrPoezykLs9EqgamOA', name: 'Fireship', topic: 'Tech & AI' },
];
