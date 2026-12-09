export interface LivingMoment {
  id: string;
  title: string;
  description: string;
  img?: string;
  pos?: string;
}

export interface LogosGathering {
  title: string;
  line: string;
  art: string;
  img?: string;
  with: string[];
}

export interface LogosItem {
  id: string;
  name: string;
  color: string;
  blurb: string;
  phrases: string[];
  gatherings: LogosGathering[];
}

export interface HomeData {
  site: {
    name: string;
    domain: string;
    stewardPubkyKey: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subhead: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    tourCtaLabel?: string;
  };
  whyWeGather: {
    heading: string;
    body: string;
    lighthousePrefix: string;
    lighthouseTerm: string;
    lighthouseSuffix: string;
    leadWord?: string;
  };
  logoi?: LogosItem[];
  livingMoments: {
    heading: string;
    subtitle: string;
    intro?: string;
    moments: LivingMoment[];
    closingPrefix: string;
    closingHighlight: string;
  };
  commonFund: {
    eyebrow?: string;
    heading: string;
    lead: string;
    body: string;
    pillars: string[];
    tourLinkLabel: string;
    tourLinkPath: string;
    sanctuaryTag?: string;
    sanctuaryHeading?: string;
    sanctuaryBody?: string;
    networkWing?: {
      tag: string;
      title: string;
      body: string;
      pills: string[];
      ctaLabel: string;
    };
    fundWing?: {
      tag: string;
      title: string;
      body: string;
      pills: string[];
      ctaLabel: string;
    };
    structurePrompt?: string;
    structureModal?: {
      heading: string;
      paragraphs: string[];
    };
    legacyPrompt: string;
    legacyModal: {
      heading: string;
      paragraphs: string[];
    };
  };
  comeIn: {
    heading: string;
    body: string;
    name: string;
    email: string;
    phone: string;
  };
  footer: {
    whisper: string;
    studioLinkLabel: string;
  };
}

export type TimeMode = 'both' | 'day' | 'night';

export interface TourSpot {
  id: string;
  x: number;
  y: number;
  title: string;
  body: string;
  tag?: string;
  time?: TimeMode;
  kind?: 'lighthouse' | 'harbor' | 'thread';
}

export interface TourDoor {
  id: string;
  x: number;
  y: number;
  label: string;
  to: string;
  time?: TimeMode;
}

export interface TourRoom {
  id: string;
  type: 'image' | 'network';
  kicker: string;
  name: string;
  intro: string;
  image: string;
  imageNight: string;
  focus: { x: number; y: number };
  spots: TourSpot[];
  doors: TourDoor[];
}

export interface TourData {
  version: number;
  site: {
    title: string;
    labels: {
      one: string;
      many: string;
      verb: string;
    };
    opener: {
      eyebrow: string;
      lines: string[];
      cta: string;
    };
    contact: {
      button: string;
      heading: string;
      body: string;
      name: string;
      phone: string;
      email: string;
    };
    legacy: {
      link: string;
      heading: string;
      body: string;
    };
  };
  rooms: TourRoom[];
}
