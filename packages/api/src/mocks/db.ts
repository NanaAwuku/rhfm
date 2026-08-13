import type {
  Branch,
  BranchRef,
  ContactMessage,
  Event,
  GalleryImage,
  ImageCredit,
  Leader,
  Region,
  Sermon,
  Settings,
  Slide,
  Testimony,
  User,
} from "../schemas";
import { placeholderAvatar, placeholderImage } from "./placeholder";

const NOW = Date.now();
const DAY = 86_400_000;

function iso(offsetDays: number, hour = 10, minute = 0): string {
  const date = new Date(NOW + offsetDays * DAY);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[''’]/g, "")
    .replace(/[^\w\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

const CC: Record<string, ImageCredit> = {
  adentan: {
    author: "Efo Komla",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:EP_Church,_Grace_&_Peace_Congregation,_Adentan_(IMG_6822).jpg",
  },
  aburi: {
    author: "Bright Kwame Ayisi",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:The_steeple_of_the_Presbyterian_Church,_Emmanuel_Congregation,_Aburi-Akuapem.jpg",
  },
  shiashie: {
    author: "Kingdom of Light 1",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Calvary_Baptist_Church_-_Shiashie_worship_service.jpg",
  },
  dawhenya: {
    author: "Graciousbounty",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Service_at_East_End_City_Church,_Dawhenya.jpg",
  },
  ayigya: {
    author: "Kingdom of Light 1",
    license: "CC BY 2.0",
    source: "https://commons.wikimedia.org/wiki/File:Victory_Baptist_Church,_Ayigya_worship_service.jpg",
  },
  mfantsipim: {
    author: "Flixtey",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Mfantsipim_School_Choir.JPG",
  },
  serenity: {
    author: "Daniel Jeddman",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Serenity_Worship_Group,_the_worship_group_in_Hamburg_led_by_Daniel_Jeddman.jpg",
  },
  sylvanus: {
    author: "Akiwumi",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:St_Sylvanus_Church_Choir.JPG",
  },
  wesley: {
    author: "Fquasie",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Accra_Wesley_Cathedral.jpg",
  },
  methodist: {
    author: "Goldenwabbit",
    license: "CC BY-SA 4.0",
    source: "https://commons.wikimedia.org/wiki/File:Methodist_church_ghana.jpg",
  },
};

const IMG = {
  logo: "/assets/rhfm_church_logo.png",
  favicon: "/assets/favicon.png",
  amoah: "/assets/Amoah.jpg",
  mangortey: "/assets/Mangortey.jpg",
  church: "/assets/church.jpg",
  cross1: "/assets/cross1.jpg",
  cross2: "/assets/cross2.jpg",
  cross3: "/assets/cross3.jpg",
  banner: "/assets/slide7.jpg",
  adentan: "/assets/cc/ep-church-grace-peace-congregation-adentan-i.jpg",
  aburi: "/assets/cc/the-steeple-of-the-presbyterian-church-emman.jpg",
  shiashie: "/assets/cc/calvary-baptist-church-shiashie-worship-serv.jpg",
  dawhenya: "/assets/cc/service-at-east-end-city-church-dawhenya.jpg",
  ayigya: "/assets/cc/victory-baptist-church-ayigya-worship-servic.jpg",
  mfantsipim: "/assets/cc/mfantsipim-school-choir.jpg",
  serenity: "/assets/cc/serenity-worship-group-the-worship-group-in.jpg",
  sylvanus: "/assets/cc/st-sylvanus-church-choir.jpg",
  wesley: "/assets/cc/accra-wesley-cathedral.jpg",
  methodist: "/assets/cc/methodist-church-ghana.jpg",
} as const;

const REGION_NAMES = ["Greater Accra", "Eastern", "Ashanti", "Central", "Northern"] as const;

const regions: Region[] = REGION_NAMES.map((name, index) => ({
  id: index + 1,
  name,
  slug: slugify(name),
  branches_count: 0,
  sort_order: index + 1,
}));

function regionRef(name: (typeof REGION_NAMES)[number]) {
  const region = regions.find((candidate) => candidate.name === name)!;
  return { id: region.id, name: region.name, slug: region.slug };
}

const DEFAULT_SERVICES = [
  { label: "Sunday Worship", day: "Sunday", starts_at: "08:00" },
  { label: "Bible Study", day: "Wednesday", starts_at: "18:00" },
  { label: "Prayer Meeting", day: "Friday", starts_at: "18:00" },
];

interface BranchSeed {
  name: string;
  region: (typeof REGION_NAMES)[number];
  pastors: string[];
  location: string;
  gps: string | null;
  phones: string[];
  hq?: boolean;
  image?: string;
}

const BRANCH_SEED: BranchSeed[] = [
  {
    name: "Bubuashie Assembly",
    region: "Greater Accra",
    pastors: ["Apostle Francis Mangortey", "Rev. Samuel Oduro"],
    location: "Near Datus International School",
    gps: "GA-365-2061",
    phones: ["0244231979", "0551700123"],
    hq: true,
    image: IMG.church,
  },
  {
    name: "Teshie Nungua Assembly",
    region: "Greater Accra",
    pastors: ["Rev. John Kofi Hodzie"],
    location: "Ayigbe Town, near former NHIS office",
    gps: "GZ-012-1896",
    phones: ["0244374482"],
    image: IMG.adentan,
  },
  {
    name: "Tantra Hill Assembly",
    region: "Greater Accra",
    pastors: ["Rev. Collins Danso Akuamoah", "Rev. Byron Gyekye"],
    location: "Near St. John's Market",
    gps: "GW-0937-9558",
    phones: ["0244109634", "0508100254"],
  },
  {
    name: "Tetegu Assembly",
    region: "Greater Accra",
    pastors: ["Rev. Benjamin Ahotoba Apprey"],
    location: "Old Tetegu, near Global Evangelical Church",
    gps: "GS-0263-6112",
    phones: ["0540480150", "0277106428"],
  },
  {
    name: "Bortianor Assembly",
    region: "Greater Accra",
    pastors: ["Rev. Augustine Kwaku Adjei", "Rev. Nii Okai Tagoe"],
    location: "Tsokume, behind the Fisherman's house",
    gps: "GS-0643-0399",
    phones: ["0244406466", "0244443189"],
  },
  {
    name: "Abossey Okai Assembly",
    region: "Greater Accra",
    pastors: ["Bro. Evans Adukpo"],
    location: "Abossey Okai (Teacher Mensah Park)",
    gps: "GA-315-1423",
    phones: ["0246333527"],
  },

  {
    name: "Koforidua Assembly",
    region: "Eastern",
    pastors: ["Apostle Joseph Amoah"],
    location: "Behind Adweso Market, on the Abogri road",
    gps: "EN-115-9501",
    phones: ["0246284397", "0249842728"],
    image: IMG.aburi,
  },
  {
    name: "Nkawkaw Assembly",
    region: "Eastern",
    pastors: ["Rev. Christopher Adane Yeboah"],
    location: "Near Pentecost Preparatory School",
    gps: "EJ-0040-2258",
    phones: ["0208152351"],
  },
  {
    name: "Akorase Assembly",
    region: "Eastern",
    pastors: ["Rev. Michael W. Dadzie"],
    location: "Akorase, Koforidua",
    gps: "E2-1018-9890",
    phones: ["0245213519", "0279782935"],
  },

  {
    name: "Bantama Assembly",
    region: "Ashanti",
    pastors: ["Apostle Dr. Joseph Acheampong"],
    location: "Bantama, adjacent Christ Revival Church",
    gps: "AK-059-7448",
    phones: ["0244796647"],
    image: IMG.ayigya,
  },
  {
    name: "Agona - Asamang Assembly",
    region: "Ashanti",
    pastors: ["Rev. Henry Agyei-Nimako"],
    location: "Agona - Asamang Konya (Kyinsaamu)",
    gps: "AZ-0670-5742",
    phones: ["0232114056", "0596895300"],
  },
  {
    name: "Kwadaso Assembly",
    region: "Ashanti",
    pastors: ["Rev. Frank Kwabena Anin"],
    location: "Kwadaso, Kumasi — behind the Church of Pentecost, Kwadaso North",
    gps: "AK-285-4735",
    phones: ["0244267752"],
  },
  {
    name: "Ampabame Assembly",
    region: "Ashanti",
    pastors: ["Rev. Yaw Oduro-Berchie"],
    location: "Ampabame, behind the Roman Catholic Church",
    gps: "AK-166-6932",
    phones: ["0230668857", "0208902965"],
  },
  {
    name: "Edwenase Assembly",
    region: "Ashanti",
    pastors: ["Elder Kwadwo Fordjour Agyapong"],
    location: "Edwenase Rehabilitation Centre",
    gps: "AK-289-1405",
    phones: ["0244289576"],
  },
  {
    name: "Tafo Assembly",
    region: "Ashanti",
    pastors: ["Rev. Joel Asare"],
    location: "Opposite the former GNTC",
    gps: "AS-U112-2802",
    phones: ["0244787121"],
  },
  {
    name: "Atasemanso Assembly",
    region: "Ashanti",
    pastors: ["Rev. Paul Asiedu"],
    location: "Atasemanso, opposite Atasemanso Market",
    gps: "AK-544-6702",
    phones: ["0246360123"],
  },
  {
    name: "Adankwame Assembly",
    region: "Ashanti",
    pastors: ["Rev. Kwame Kyei"],
    location: "Akwasi J.K. House",
    gps: "AH-1552-2227",
    phones: ["0243359028"],
  },
  {
    name: "Fomesua Assembly",
    region: "Ashanti",
    pastors: ["Elder Eric Asiamah"],
    location: "Fomesua",
    gps: null,
    phones: ["0244438109"],
  },
  {
    name: "Bronkong Assembly",
    region: "Ashanti",
    pastors: ["Elder John K. Blankson"],
    location: "Bronkong, Kumasi",
    gps: "AF-0294-0743",
    phones: [],
  },

  {
    name: "Cape Coast Assembly",
    region: "Central",
    pastors: ["Apostle Dr. Eric Amprofi Boham"],
    location: "Abura New Town Junction",
    gps: "CC-092-4631",
    phones: ["0244021247", "0245188588"],
    image: IMG.methodist,
  },
  {
    name: "Winneba Assembly",
    region: "Central",
    pastors: ["Pastor Okwei Dowuona"],
    location: "Winnesec Junction",
    gps: "CE-052-9780",
    phones: ["0244089153", "0208138523"],
  },
  {
    name: "Agona Swedru Assembly",
    region: "Central",
    pastors: ["Rev. Albert Owusu Ansah"],
    location: "Apeibi",
    gps: "CO-0013-5827",
    phones: ["0244950767"],
  },
  {
    name: "Effutu Koforidua Assembly",
    region: "Central",
    pastors: ["Pastor Abraham Osei Fidel"],
    location: "Effutu Koforidua New Site",
    gps: "CC-507-3569",
    phones: ["0245188588"],
  },
  {
    name: "Ebubonko (Bonkus) Assembly",
    region: "Central",
    pastors: ["Pastor Abraham Osei Fidel"],
    location: "Ebubonko M/A Basic School (Basic Six classroom)",
    gps: null,
    phones: ["0549268386"],
  },

  {
    name: "Savelugu Assembly",
    region: "Northern",
    pastors: ["Bro. Edward Yarteh"],
    location: "Diare, Northern Region",
    gps: "NU-5332-5138",
    phones: ["0553140982"],
  },
];

const branches: Branch[] = BRANCH_SEED.map((seed, index) => ({
  id: index + 1,
  name: seed.name,
  slug: slugify(seed.name.replace(/ Assembly$/, "")),
  region: regionRef(seed.region),
  pastors: seed.pastors,
  location: seed.location,
  digital_address: seed.gps,
  phones: seed.phones,
  email: null,
  latitude: null,
  longitude: null,
  image_url: seed.image ?? placeholderImage(seed.name, seed.name),
  is_headquarters: seed.hq ?? false,
  service_times: DEFAULT_SERVICES,
  sort_order: index + 1,
}));

for (const region of regions) {
  region.branches_count = branches.filter((branch) => branch.region.id === region.id).length;
}

function branchRef(name: string): BranchRef | null {
  const branch = branches.find((candidate) => candidate.name === name);
  return branch ? { id: branch.id, name: branch.name, slug: branch.slug } : null;
}

const LEADER_SEED: Array<{
  name: string;
  title: string;
  category: Leader["category"];
  photo?: string;
  branch?: string;
  bio?: string;
}> = [
  {
    name: "Apostle Joseph Amoah",
    title: "General Overseer",
    category: "executive",
    photo: IMG.amoah,
    branch: "Koforidua Assembly",
    bio: "Apostle Joseph Amoah was inducted as General Overseer of Redemption Hour Faith Ministries in February 2020, succeeding Apostle Dr. Samuel Otoo. He also pastors the Koforidua Assembly in the Eastern Region.",
  },
  {
    name: "Apostle Francis Mangortey",
    title: "Assistant General Overseer",
    category: "executive",
    photo: IMG.mangortey,
    branch: "Bubuashie Assembly",
    bio: "One of the church's longest-serving ministers, Apostle Francis Mangortey came into the ministry through Archbishop Benson Idahosa's 1977 Accra crusade and was among the eight members who held the church together after the breakaway of the early 1980s. He leads the Bubuashie Assembly.",
  },
  {
    name: "Apostle Dr. Eric Amprofi Boham",
    title: "General Secretary",
    category: "executive",
    branch: "Cape Coast Assembly",
    bio: "General Secretary of the ministry, overseeing administration across the five regions alongside his pastoral work at the Cape Coast Assembly.",
  },
  {
    name: "Apostle Dr. Joseph Acheampong",
    title: "Ashanti Regional Apostle",
    category: "regional",
    branch: "Bantama Assembly",
    bio: "Oversees the ten assemblies of the Ashanti Region and pastors the Bantama Assembly in Kumasi.",
  },
  {
    name: "Rev. Christopher Adane Yeboah",
    title: "Head — Nkawkaw Assembly",
    category: "assembly",
    branch: "Nkawkaw Assembly",
  },
  {
    name: "Rev. Frank Kwabena Anin",
    title: "Head — Kwadaso Assembly",
    category: "assembly",
    branch: "Kwadaso Assembly",
  },
];

const leaders: Leader[] = LEADER_SEED.map((seed, index) => ({
  id: index + 1,
  name: seed.name,
  title: seed.title,
  category: seed.category,
  photo_url: seed.photo ?? placeholderAvatar(seed.name),
  bio: seed.bio ?? null,
  email: null,
  branch: seed.branch ? branchRef(seed.branch) : null,
  sort_order: index + 1,
}));

const SERMON_SEED: Array<{
  title: string;
  preacher: string;
  scripture: string;
  series: string | null;
  summary: string;
  tags: string[];
  branch?: string;
  image?: string;
}> = [
  {
    title: "My God Is Able",
    preacher: "Apostle Joseph Amoah",
    scripture: "2 Corinthians 9:8",
    series: "Theme 2025: My God Is Able",
    summary:
      "The opening message on this year's theme. God is able to make all grace abound toward you — not so that you may merely survive, but so that you may abound in every good work.",
    tags: ["theme-2025", "grace", "faith"],
    branch: "Bubuashie Assembly",
    image: IMG.cross3,
  },
  {
    title: "Able to Keep You From Falling",
    preacher: "Apostle Francis Mangortey",
    scripture: "Jude 1:24-25",
    series: "Theme 2025: My God Is Able",
    summary:
      "A continuation of the year's theme. The One who saved you is the same One who holds you — and He is able to present you faultless before His presence with exceeding joy.",
    tags: ["theme-2025", "perseverance"],
    branch: "Bubuashie Assembly",
    image: IMG.cross1,
  },
  {
    title: "Walking in the Spirit",
    preacher: "Apostle Dr. Eric Amprofi Boham",
    scripture: "Galatians 5:16-25",
    series: null,
    summary:
      "Walk in the Spirit and you shall not fulfil the lust of the flesh. On the daily, practical work of yielding to the Holy Spirit.",
    tags: ["holiness", "holy-spirit"],
    branch: "Cape Coast Assembly",
    image: IMG.cross2,
  },
  {
    title: "Faith Comes By Hearing",
    preacher: "Apostle Dr. Joseph Acheampong",
    scripture: "Romans 10:8-17",
    series: null,
    summary:
      "Faith is not something you manufacture. It comes by hearing, and hearing by the word of God — which is why what you listen to matters more than you think.",
    tags: ["faith", "the-word"],
    branch: "Bantama Assembly",
  },
  {
    title: "To Reach the Unreached",
    preacher: "Apostle Joseph Amoah",
    scripture: "Romans 10:14-15",
    series: "Our Mission",
    summary:
      "A missions Sunday message on the first half of our mission statement. How shall they hear without a preacher, and how shall they preach unless they are sent?",
    tags: ["missions", "evangelism"],
    image: IMG.dawhenya,
  },
  {
    title: "Devoted Disciples",
    preacher: "Rev. Christopher Adane Yeboah",
    scripture: "Acts 2:42-47",
    series: "Our Mission",
    summary:
      "The second half of our mission: making disciples, not merely converts. What the first church actually devoted itself to, and what that asks of us.",
    tags: ["discipleship", "acts"],
    branch: "Nkawkaw Assembly",
  },
  {
    title: "Holiness Is Not Optional",
    preacher: "Rev. Frank Kwabena Anin",
    scripture: "1 Peter 1:13-16",
    series: null,
    summary:
      "The first of our four values, examined honestly. Be holy, for I am holy — a command, not a suggestion, and one God Himself equips us to obey.",
    tags: ["holiness", "values"],
    branch: "Kwadaso Assembly",
  },
  {
    title: "The God Who Restores",
    preacher: "Apostle Francis Mangortey",
    scripture: "Joel 2:23-27",
    series: null,
    summary:
      "I will restore to you the years the locusts have eaten. A word for anyone counting losses rather than blessings.",
    tags: ["restoration", "hope"],
    branch: "Bubuashie Assembly",
  },
  {
    title: "Ascribe to the Lord",
    preacher: "Apostle Joseph Amoah",
    scripture: "Psalm 29:1-2",
    series: null,
    summary:
      "Worship the Lord in the splendour of His holiness. On what worship actually is, and why it is the church's first work rather than its warm-up.",
    tags: ["worship", "psalms"],
    image: IMG.serenity,
  },
  {
    title: "A House Built on Prayer",
    preacher: "Apostle Dr. Joseph Acheampong",
    scripture: "Isaiah 56:6-8",
    series: null,
    summary:
      "From thirteen people praying in an office in Lartebiokorshie to twenty-two assemblies. Our history is a prayer-meeting history, and it should stay that way.",
    tags: ["prayer", "history"],
    branch: "Bantama Assembly",
  },
];

const sermons: Sermon[] = SERMON_SEED.map((seed, index) => {
  const preachedAt = iso(-(index * 7) - 3, 9, 30);
  return {
    id: index + 1,
    title: seed.title,
    slug: slugify(seed.title),
    preacher: seed.preacher,
    series: seed.series,
    scripture_reference: seed.scripture,
    summary: seed.summary,
    body: null,
    audio_url: null,
    video_url: null,
    thumbnail_url: seed.image ?? placeholderImage(seed.title, seed.title),
    duration_seconds: null,
    branch: seed.branch ? branchRef(seed.branch) : null,
    preached_at: preachedAt,
    published_at: preachedAt,
    is_featured: index < 3,
    tags: seed.tags,
    created_at: preachedAt,
    updated_at: preachedAt,
  };
});

const EVENT_SEED: Array<{
  title: string;
  category: Event["category"];
  location: string;
  branch?: string;
  description: string;
  offsetDays: number;
  hour: number;
  hours: number;
  image?: string;
}> = [
  {
    title: "Annual Convention 2026",
    category: "convention",
    location: "Bubuashie Headquarters",
    branch: "Bubuashie Assembly",
    description:
      "Our national gathering, gathering all twenty-two assemblies at the Bubuashie headquarters for four days of teaching, worship and ordination. Delegates from every region are expected.",
    offsetDays: 34,
    hour: 8,
    hours: 10,
    image: IMG.shiashie,
  },
  {
    title: "Greater Accra Regional Crusade",
    category: "crusade",
    location: "Tantra Hill, near St. John's Market",
    branch: "Tantra Hill Assembly",
    description:
      "Three evenings of open-air ministry with the Greater Accra assemblies. Counselling and follow-up teams will be on hand each night.",
    offsetDays: 12,
    hour: 17,
    hours: 4,
    image: IMG.dawhenya,
  },
  {
    title: "All Nations For Christ Bible Institute — New Intake",
    category: "training",
    location: "Bubuashie Headquarters",
    branch: "Bubuashie Assembly",
    description:
      "Registration opens for the next cohort of the Bible Institute, the school Archbishop Idahosa encouraged the church to establish. Open to members from every assembly.",
    offsetDays: 21,
    hour: 9,
    hours: 3,
  },
  {
    title: "Ministers' and Wives' Retreat",
    category: "training",
    location: "Koforidua Assembly",
    branch: "Koforidua Assembly",
    description:
      "Two days set aside for the ministers of the five regions and their spouses — teaching, rest and prayer together.",
    offsetDays: 47,
    hour: 8,
    hours: 8,
  },
  {
    title: "Ashanti Regional Youth Conference",
    category: "youth",
    location: "Bantama Assembly, Kumasi",
    branch: "Bantama Assembly",
    description:
      "The Ashanti assemblies bring their young people together for worship, seminars and sport. Ages 13–30.",
    offsetDays: 26,
    hour: 9,
    hours: 9,
    image: IMG.ayigya,
  },
  {
    title: "Watchnight Service",
    category: "service",
    location: "All assemblies",
    description:
      "Every assembly across the five regions gathers to see the year in with thanksgiving, communion and prayer.",
    offsetDays: 58,
    hour: 21,
    hours: 4,
  },
  {
    title: "Cape Coast Community Outreach",
    category: "outreach",
    location: "Abura New Town, Cape Coast",
    branch: "Cape Coast Assembly",
    description:
      "House-to-house evangelism and a medical screening in partnership with local health workers, in the tradition of the aggressive outreach the fellowship began with in 1977.",
    offsetDays: 17,
    hour: 8,
    hours: 6,
  },
  {
    title: "Monthly All-Night Prayer",
    category: "prayer",
    location: "Bubuashie Headquarters",
    branch: "Bubuashie Assembly",
    description:
      "The last Friday of every month, from 10pm until dawn. Open to every member and to anyone who would like prayer.",
    offsetDays: 9,
    hour: 22,
    hours: 7,
  },
  {
    title: "Northern Sector Mission Week",
    category: "outreach",
    location: "Diare, Savelugu",
    branch: "Savelugu Assembly",
    description:
      "A week supporting the Savelugu Assembly, our northernmost work, with teams travelling up from Accra and Kumasi.",
    offsetDays: -18,
    hour: 8,
    hours: 8,
  },
  {
    title: "Harvest Thanksgiving",
    category: "service",
    location: "All assemblies",
    description:
      "Our yearly harvest, held simultaneously across every assembly, with proceeds going to the building fund and the Bible Institute.",
    offsetDays: -32,
    hour: 8,
    hours: 5,
  },
];

const events: Event[] = EVENT_SEED.map((seed, index) => {
  const startsAt = iso(seed.offsetDays, seed.hour, 0);
  return {
    id: index + 1,
    title: seed.title,
    slug: slugify(seed.title),
    description: seed.description,
    category: seed.category,
    branch: seed.branch ? branchRef(seed.branch) : null,
    location: seed.location,
    starts_at: startsAt,
    ends_at: new Date(new Date(startsAt).getTime() + seed.hours * 3_600_000).toISOString(),
    is_all_day: false,
    image_url: seed.image ?? placeholderImage(seed.title, seed.title),
    registration_url: null,
    published_at: iso(seed.offsetDays - 40, 9, 0),
    created_at: iso(seed.offsetDays - 40, 9, 0),
    updated_at: iso(seed.offsetDays - 20, 9, 0),
  };
});

const TESTIMONY_SEED: Array<{
  name: string;
  occupation: string;
  body: string;
  scripture?: string;
  branch?: string;
}> = [
  {
    name: "Millicent Fusese",
    occupation: "Seamstress",
    body: "For two years I carried a case that would not move. I brought it to the Friday prayer meeting and left it there. Three months later it was settled without my lifting a finger. If you confess with your mouth that Jesus is Lord and believe in your heart that God raised Him from the dead, you will be saved — I have proved it.",
    scripture: "Romans 10:8-10",
    branch: "Bubuashie Assembly",
  },
  {
    name: "Kwabena Mensah",
    occupation: "Trader, Abossey Okai",
    body: "My shop burned down in 2023 and I lost everything I had built over eleven years. The Abossey Okai Assembly stood with me — not only in prayer but with real help. Today the shop is open again and bigger than before. My God is able.",
    scripture: "2 Corinthians 9:8",
    branch: "Abossey Okai Assembly",
  },
  {
    name: "Grace Ampofo",
    occupation: "Nurse, Koforidua",
    body: "The doctors told my mother to prepare for the worst. The Koforidua Assembly held an all-night for her. She walked out of the hospital on her own feet two weeks later, and she has not been back since.",
    scripture: "Jeremiah 30:17",
    branch: "Koforidua Assembly",
  },
  {
    name: "Ebenezer Offei",
    occupation: "Student",
    body: "I came to the Bible Institute with no money for the fees and no idea how I would finish. Every term the Lord provided through someone different. I graduated last year without a single debt. Faith really does come by hearing the word of God.",
    scripture: "Romans 10:17",
    branch: "Bubuashie Assembly",
  },
  {
    name: "Yaa Serwaa Boateng",
    occupation: "Teacher, Kumasi",
    body: "After eight years of marriage without a child, we stopped counting and started praying. Our daughter is now three years old. I tell every woman who is still waiting: the God who did it for me has not changed.",
    scripture: "1 Samuel 1:27",
    branch: "Bantama Assembly",
  },
  {
    name: "Samuel Nartey",
    occupation: "Driver, Tetegu",
    body: "I was drinking my wages every week and my family had given up on me. Somebody from the Tetegu Assembly kept visiting me anyway. It has been four years now and I have not touched it. Those who are Christ's have crucified the flesh with its passions and desires.",
    scripture: "Galatians 5:24",
    branch: "Tetegu Assembly",
  },
];

const testimonies: Testimony[] = TESTIMONY_SEED.map((seed, index) => ({
  id: index + 1,
  name: seed.name,
  occupation: seed.occupation,
  body: seed.body,
  scripture_reference: seed.scripture ?? null,
  photo_url: placeholderAvatar(seed.name),
  branch: seed.branch ? branchRef(seed.branch) : null,
  is_featured: index < 3,
  published_at: iso(-(index * 9) - 4, 12, 0),
  created_at: iso(-(index * 9) - 5, 12, 0),
}));

const GALLERY_SEED: Array<{
  title: string;
  album: string;
  image: string;
  credit: ImageCredit | null;
  caption?: string;
}> = [
  { title: "Sunday worship", album: "Worship", image: IMG.shiashie, credit: CC.shiashie!, caption: "The congregation gathered for Sunday morning worship." },
  { title: "Morning service", album: "Worship", image: IMG.dawhenya, credit: CC.dawhenya!, caption: "A Sunday service in full." },
  { title: "Praise and worship", album: "Worship", image: IMG.ayigya, credit: CC.ayigya!, caption: "Praise time before the message." },
  { title: "The worship team", album: "Music", image: IMG.serenity, credit: CC.serenity!, caption: "Leading the congregation in worship." },
  { title: "Church choir", album: "Music", image: IMG.sylvanus, credit: CC.sylvanus!, caption: "The choir in ministration." },
  { title: "Youth choir", album: "Music", image: IMG.mfantsipim, credit: CC.mfantsipim!, caption: "Young voices leading praise." },
  { title: "Headquarters, Bubuashie", album: "Our assemblies", image: IMG.church, credit: null, caption: "The Bubuashie headquarters, home of the ministry since 1992." },
  { title: "Congregation gathered", album: "Our assemblies", image: IMG.adentan, credit: CC.adentan!, caption: "A full house on a Sunday morning." },
  { title: "The steeple", album: "Our assemblies", image: IMG.aburi, credit: CC.aburi!, caption: "Standing over the town." },
  { title: "Cathedral interior", album: "Our assemblies", image: IMG.wesley, credit: CC.wesley!, caption: "Inside the sanctuary." },
  { title: "Sunday gathering", album: "Our assemblies", image: IMG.methodist, credit: CC.methodist!, caption: "Meeting together." },
  { title: "The word of God", album: "Devotion", image: IMG.cross3, credit: null, caption: "Ascribe to the Lord the glory due His name." },
];

const galleryImages: GalleryImage[] = GALLERY_SEED.map((seed, index) => ({
  id: index + 1,
  title: seed.title,
  caption: seed.caption ?? null,
  image_url: seed.image,
  album: seed.album,
  credit: seed.credit,
  taken_at: iso(-(index * 21) - 10, 11, 0),
  sort_order: index + 1,
}));

const slides: Slide[] = [
  {
    id: 1,
    title: "Welcome to Redemption Hour Faith Ministries",
    subtitle: "Theme for 2025: My God is Able — 2 Corinthians 9:8",
    image_url: IMG.cross3,
    cta_label: "Find an assembly near you",
    cta_url: "/branches",
    credit: null,
    is_active: true,
    sort_order: 1,
  },
  {
    id: 2,
    title: "We love God. We believe in God.",
    subtitle: "Twenty-two assemblies across five regions of Ghana",
    image_url: IMG.shiashie,
    cta_label: "Our history",
    cta_url: "/history",
    credit: CC.shiashie!,
    is_active: true,
    sort_order: 2,
  },
  {
    id: 3,
    title: "To reach the unreached for Jesus Christ",
    subtitle: "And to disciple them for the Kingdom of God",
    image_url: IMG.dawhenya,
    cta_label: "Listen to a message",
    cta_url: "/sermons",
    credit: CC.dawhenya!,
    is_active: true,
    sort_order: 3,
  },
];

const settings: Settings = {
  church_name: "Redemption Hour Faith Ministries",
  short_name: "RHFM",
  logo_url: IMG.logo,
  favicon_url: IMG.favicon,
  tagline: "We love God. We believe in God.",
  theme_of_year: {
    year: 2025,
    title: "My God is Able",
    scripture_reference: "2 Corinthians 9:8",
    scripture_text:
      "And God is able to make all grace abound toward you, that you, always having all sufficiency in all things, may have an abundance for every good work.",
  },
  mission: "To reach the unreached for Jesus Christ and to disciple them for the Kingdom of God.",
  vision: "To develop devoted disciples in Christ to make Him known to others.",
  values: ["Holiness", "Righteousness", "Love", "Faith in the power of the Holy Spirit"],
  history: [
    "In 1977, the late Archbishop Benson Idahosa from Nigeria had a television ministry in Ghana that blessed the lives of many Ghanaians, and it was out of that television ministry that Redemption Hour Faith Ministries was born. Many who heard him on television went to his office at Lartebiokorshie for counselling, coordinated by his secretary, Sister Josephine Pappoe. Over time, some of those converted through the television ministry decided to meet at the office for a prayer meeting. About thirteen people started this prayer meeting, including Pastor Mary, Sister Josephine Pappoe, and Mrs. Kumi, a seamstress who used to sew for Mrs. Idahosa.",
    "The Archbishop held a crusade in Accra in 1977, and at the crusade grounds he announced that he was going to worship at Redemption Hour Faith Ministries. The crusade brought in Frimpong Mireku and his wife, Wofa Ntiamoah, Brother Stephen Mensah, Apostle Francis Mangortey and many others. The Archbishop invited some Ghanaians and trained them as pastors in Nigeria, which brought great revival to our nation. The first batch included the late Bishop Oduro Anokye, Archbishop Duncan Williams, Apostle Otoo, Rev. Ransford Yeboah and Pastor Mettle. About two hundred people who gave their lives to Christ at the crusade also joined the fellowship, and members embarked on aggressive house-to-house evangelism to win souls for Christ.",
    "Archbishop Idahosa asked one of the pastors who had graduated from Bible school in Benin City, Nigeria, to become minister-in-charge of the fellowship and make it a church. Pastor Mettle was the first to oversee the church. Pastor Agyare became the second minister and left in 1982. Reverend Anokye, then in Kumasi with Rev. Samuel Otoo, was called by Archbishop Idahosa to help the Accra Assembly, and later opened the Kaneshie Assembly.",
    "Pastor Ransford later left the church, and almost all the members who came through the crusade went with him. The church had about five hundred members at that time; afterwards only eight remained — Pastor Francis Mangortey and his wife, Deacon and the late Mrs. Adu Baah, Lydia Larteler Mensah, Elder Boakye and his wife of blessed memory, and Deacon Armah. All the assemblies came together to hold a revival at the headquarters to gather new people again, and through it Pastor Christopher and Mama Martha Nayo rejoined the church. Rev. Anokye became Bishop.",
    "The church joined the Ghana Pentecostal Council — now the Ghana Pentecostal and Charismatic Council — in 1982 as its eighth member, having been registered with the Accra Municipal Authority for weddings in 1980.",
    "In 1990 the Government ordered that churches should no longer worship in classrooms, so all the assemblies returned to the old place at Lartebiokorshie, and the Bishop advised the church to build one central place of worship before spreading again. The assemblies that came together then were New Town, Mamprobi, Kwashieman and Camara. Of twelve pastors, most resigned, leaving only Pastors Mary Agyeibi, Essilfie and the late Bishop Oduro Anokye.",
    "The church moved from Lartebiokorshie to Bubuashie in 1992, worshipping under a canopy while the building was still under construction. With the help of Archbishop Idahosa, the church bought land at Bubuashie, where the Bubuashie Assembly worships today. The Archbishop advised that the church should let its light shine and affect society, and so the All Nations For Christ Bible Institute was started, from which many pastors have been trained in this country.",
    "Archbishop Benson Idahosa paid his last visit to the church in Ghana on 20th January 1998 and went to be with the Lord the same year. The late Bishop J. O. Anokye served as General Overseer until his death on 30th July 2009; before his death he ordained pastors as Apostles to oversee the regions. Apostle Dr. Samuel Otoo was inducted as General Overseer on 29th August 2010 and retired in November 2019. He was succeeded by Apostle Joseph Amoah in February 2020.",
    "To the glory of the Lord, Redemption Hour Faith Ministries currently has twenty-two assemblies across the country, and we are hoping and praying to open more branches. We give all the glory to the Lord. Amen.",
  ],
  history_scripture:
    "Ascribe to the LORD, O mighty ones, ascribe to the LORD glory and strength. Ascribe to the LORD the glory due his name; worship the LORD in the splendour of His holiness. — Psalm 29:1-2",
  founded_year: 1977,
  headquarters: "Bubuashie, Accra — near Datus International School (GA-365-2061)",
  phone: "0244231979",
  email: "info@rhfm.org.gh",
  socials: { facebook: null, instagram: null, youtube: null, x: null },
};

const users: User[] = [
  {
    id: 1,
    name: "Apostle Joseph Amoah",
    email: "gs@rhfm.org.gh",
    role: "super_admin",
    branch: null,
    avatar_url: IMG.amoah,
    is_active: true,
    last_login_at: iso(0, 7, 40),
    created_at: iso(-800, 9, 0),
  },
  {
    id: 2,
    name: "Apostle Dr. Eric Amprofi Boham",
    email: "secretary@rhfm.org.gh",
    role: "admin",
    branch: null,
    avatar_url: placeholderAvatar("Apostle Dr. Eric Amprofi Boham"),
    is_active: true,
    last_login_at: iso(-2, 16, 12),
    created_at: iso(-700, 9, 0),
  },
  {
    id: 3,
    name: "Rev. Frank Kwabena Anin",
    email: "kwadaso@rhfm.org.gh",
    role: "editor",
    branch: branchRef("Kwadaso Assembly"),
    avatar_url: placeholderAvatar("Rev. Frank Kwabena Anin"),
    is_active: true,
    last_login_at: iso(-9, 11, 5),
    created_at: iso(-320, 9, 0),
  },
  {
    id: 4,
    name: "Rev. Christopher Adane Yeboah",
    email: "nkawkaw@rhfm.org.gh",
    role: "editor",
    branch: branchRef("Nkawkaw Assembly"),
    avatar_url: placeholderAvatar("Rev. Christopher Adane Yeboah"),
    is_active: false,
    last_login_at: null,
    created_at: iso(-120, 9, 0),
  },
];

const CONTACT_SEED: Array<{ subject: string; body: string; read: boolean; name: string; branch?: string }> = [
  {
    name: "Akosua Frimpong",
    subject: "Joining the Tantra Hill Assembly",
    body: "Good afternoon. I have just moved to the Tantra Hill area and I am looking for a church. Please what time is your Sunday service and is there anything for children?",
    read: false,
    branch: "Tantra Hill Assembly",
  },
  {
    name: "Emmanuel Tetteh",
    subject: "Bible Institute admission",
    body: "I would like to know the requirements and fees for the All Nations For Christ Bible Institute, and when the next intake begins.",
    read: false,
  },
  {
    name: "Comfort Asare",
    subject: "Request for prayer",
    body: "Please I need the church to stand with me in prayer concerning my son who has been unwell for some months now. God bless you.",
    read: false,
  },
  {
    name: "Isaac Boadu",
    subject: "Wedding at the Bubuashie Assembly",
    body: "My fiancée and I are members at Bubuashie and would like to begin marriage counselling. Who should we speak to?",
    read: true,
    branch: "Bubuashie Assembly",
  },
  {
    name: "Rita Owusu",
    subject: "Is there an assembly in Takoradi?",
    body: "I saw the branches page and could not find anything in the Western Region. Are there plans to open one? I would gladly help.",
    read: true,
  },
];

const contactMessages: ContactMessage[] = CONTACT_SEED.map((seed, index) => ({
  id: index + 1,
  name: seed.name,
  email: `${slugify(seed.name).replace(/-/g, ".")}@example.com`,
  phone: index % 2 === 0 ? "024" + String(1000000 + index * 137911).slice(0, 7) : null,
  subject: seed.subject,
  body: seed.body,
  branch: seed.branch ? branchRef(seed.branch) : null,
  is_read: seed.read,
  created_at: iso(-index - 1, 9, 5),
}));

export const db = {
  regions,
  branches,
  leaders,
  sermons,
  events,
  testimonies,
  galleryImages,
  slides,
  settings,
  users,
  contactMessages,
};

export type Db = typeof db;

export function nextId(rows: Array<{ id: number }>): number {
  return rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;
}

export function uniqueSlug(base: string, rows: Array<{ slug: string }>, ignoreId?: number): string {
  const candidateBase = slugify(base) || "untitled";
  let candidate = candidateBase;
  let suffix = 1;
  const taken = new Set(
    rows.filter((row) => (row as { id?: number }).id !== ignoreId).map((row) => row.slug),
  );
  while (taken.has(candidate)) {
    suffix += 1;
    candidate = `${candidateBase}-${suffix}`;
  }
  return candidate;
}

export function recountRegions(): void {
  for (const region of db.regions) {
    region.branches_count = db.branches.filter((branch) => branch.region.id === region.id).length;
  }
}

export function syncBranchRefs(branchId: number, ref: BranchRef | null): void {
  const collections = [db.sermons, db.events, db.testimonies, db.leaders, db.users, db.contactMessages];
  for (const rows of collections) {
    for (const row of rows as Array<{ branch: BranchRef | null }>) {
      if (row.branch?.id === branchId) row.branch = ref;
    }
  }
}
