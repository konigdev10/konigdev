export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://konigdev.thychel2208.workers.dev"
).replace(/\/$/, "");

export const SITE_CONFIG = {
  url: SITE_URL,
  name: "Esdras Thychel MBOULOUKOUE",
  brand: "KoniG.dev",
  title: "Développeur Full-Stack & IA Freelance",
  location: "Brazzaville, République du Congo",
  timezone: "UTC+1",
  whatsapp: {
    raw: "+242053315733",
    display: "+242 05 331 57 33",
    url: "https://wa.me/242053315733?text=Bonjour%20Esdras%2C%20je%20souhaite%20discuter%20d%27un%20projet.",
  },
  github: {
    url: "https://github.com/konigdev10",
    username: "konigdev10",
  },
  email: "thychel2208@gmail.com",
  linkedin: {
    url: "https://www.linkedin.com/in/esdras-thychel-mbouloukoue-ba6b76448?utm_source=share_via&utm_content=profile&utm_medium=member_ios",
    handle: "Esdras Thychel",
  },
  youtube: {
    url: "https://youtube.com/@esdrasthychelmbouloukoue?si=gAUIZ8ypl_aqbpO3",
    handle: "@esdrasthychelmbouloukoue",
  },
  tiktok: {
    url: "https://www.tiktok.com/@konig.dev2?_r=1&_t=ZS-9CWWSFAdfSW",
    handle: "@konig.dev2",
  },
  facebook: {
    url: "https://www.facebook.com/share/1D7Lpyv1Su/?mibextid=wwXIfr",
    handle: "KoniG.dev",
  },
  telegram: {
    url: "https://t.me/Konigdev2286",
    handle: "@Konigdev2286",
  },
};
