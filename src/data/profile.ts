/*
Who I am and what I do. News and profile show on the home page, the rest on the page of its name.
*/

import type { Entry, Link } from "./types";

export const profile = {
  name: "Yiyang Zhu",
  role: "Ph.D. student in physical AI and immersive communication",
  affiliation: ["School of Electrical & Electronic Engineering", "Nanyang Technological University, Singapore"],
  email: "yiyangzhu@ieee.org",
  // Put a picture in public/ and set this to its file name, e.g. 'photo.jpg'.
  photo: undefined as string | undefined,
  // For a CV, add { label: 'CV', url: './cv.pdf' }
  links: [
    { label: "Google Scholar", url: "https://scholar.google.com/citations?user=LWh42_8AAAAJ&hl=en" },
    { label: "GitHub", url: "https://github.com/YiyangZYY" },
    { label: "Hugging Face", url: "https://huggingface.co/ScreeperC" },
    { label: "OpenMaxwell", url: "https://openmaxwell.org" }
  ] satisfies Link[]
};

export const news: { date: string; title: string; text: string; url?: string }[] = [
  {
    date: "Dec 2026",
    title: "Our team (Team OpenMaxwell)",
    text: "ranked 2nd globally in the IEEE ICASSP 2027 Signal Processing Grand Challenge (Lunar Radio Map Prediction). Congrats to all team members!"
  },
  {
    date: "Dec 2026",
    title: "sionna-rs",
    text: "v0.1.0 is released: an open-source rewrite of NVIDIA Sionna in Rust and CUDA, made to be faster and stay differentiable.",
    url: "https://github.com/YiyangZYY/sionna-rs"
  },
  { date: "Dec 2026", title: "HoloRoPE", text: "is accepted to ICLR 2027. Congrats to Ziheng Liu and all co-authors." },
  {
    date: "Dec 2026",
    title: "Radio2Map",
    text: "is on arXiv. It reads 3D cities from sparse radio measurements.",
    url: "https://arxiv.org/abs/2612.03464"
  },
  { date: "Nov 2026", title: "Seeing the Invisible", text: "is on arXiv.", url: "https://arxiv.org/abs/2611.28123" },
  {
    date: "Nov 2026",
    title: "From Points to Trajectories",
    text: "is on arXiv.",
    url: "https://arxiv.org/abs/2611.24249"
  }
];

export const projects: { name: string; role: string; text: string; links: Link[] }[] = [
  {
    name: "RadioVISTA",
    role: "Project leader, OpenMaxwell",
    text: "A 3D urban ray-tracing engine that can be set up from any real-world coordinate, and a benchmark for physical reasoning in vision-language models.",
    links: [
      { label: "Project page", url: "https://radiovista.github.io" },
      { label: "Dataset", url: "https://huggingface.co/datasets/ScreeperC/radiovista-bench" }
    ]
  },
  {
    name: "sionna-rs",
    role: "Project leader",
    text: "A rewrite of NVIDIA Sionna, the library for simulating wireless systems, made to be faster and easier to read. It covers link level, system level and ray tracing, with an engine in Rust and CUDA and gradients through PyTorch.",
    links: [{ label: "GitHub", url: "https://github.com/YiyangZYY/sionna-rs" }]
  },
  {
    name: "EnvForIO",
    role: "Creator",
    text: "A privacy-first desktop research workspace that turns paper deadlines into daily workload plans and monitors GPU clusters over SSH. Built with Rust, Tauri and TypeScript.",
    links: [{ label: "GitHub", url: "https://github.com/EnvForIO/EnvForIO" }]
  },
  {
    name: "MPE2",
    role: "Contributor, Farama Foundation",
    text: "Multi-Particle Environments, an open-source benchmark library for multi-agent reinforcement learning.",
    links: [{ label: "GitHub", url: "https://github.com/Farama-Foundation/MPE2" }]
  }
];

export const research: { title: string; role: string; text: string; links?: Link[] }[] = [
  {
    title: "Physical AI and radio-field reasoning",
    role: "Project Leader, RadioVISTA (OpenMaxwell), 2026 – present",
    text: "Building a 3D urban ray-tracing engine that works from any real-world coordinate, and a benchmark for physical reasoning in vision-language models. The benchmark revealed a field-path dissociation: frontier models judge well where a radio field is strong, but fail to tell whether a single propagation path exists.",
    links: [
      { label: "Project page", url: "https://radiovista.github.io" },
      { label: "Paper", url: "https://arxiv.org/abs/2611.28123" }
    ]
  },
  {
    title: "Quantum-native atomic receivers",
    role: "Researcher, Temasek Laboratories@NTU Innovation Fund, 2025 – present",
    text: "Studying quantum-native atomic receiver architectures and AI-assisted signal processing for next-generation wireless sensing and communications."
  },
  {
    title: "Event-native immersive communication",
    role: "NTU, 2026 – present",
    text: "Rethinking 6G immersive communication around physical events instead of raw multimodal streams, and how multimodal models should align the trajectories of physical events.",
    links: [
      { label: "Communication paper", url: "https://arxiv.org/abs/2610.12270" },
      { label: "Alignment paper", url: "https://arxiv.org/abs/2611.24249" }
    ]
  },
  {
    title: "Multi-agent reinforcement learning for cell-free massive MIMO",
    role: "Research Assistant, Beijing Jiaotong University, 2021 – 2025",
    text: "Designed distributed algorithms for RIS- and SIM-aided cell-free massive MIMO systems, covering precoding, phase-shift design, power allocation and access-point selection. This work led to publications in IEEE TWC, JSAC, TSP and TVT."
  }
];

export const funding: Entry[] = [
  {
    title: "Quantum-Native Atomic Receiver",
    detail: "Temasek Laboratories@NTU Innovation Fund",
    period: "2025 – present"
  },
  {
    title: "Research on Interpretable Large Models for Wireless Communication",
    detail: "Special Program for Key Basic Research, Ministry of Science and Technology, China",
    period: "2025 – 2027"
  },
  {
    title: "Research on Cell-Free Massive MIMO Based on Multi-Agent Reinforcement Learning",
    detail: "National Natural Science Foundation of China, General Program",
    period: "2025 – 2028"
  }
];

export const service: Entry[] = [
  {
    title: "Director of Student Integration and Orientation, NTU EEE Graduate Students’ Club",
    period: "2025 – present"
  },
  { title: "Co-organizer (student leader), IEEE PIMRC", period: "2026" },
  { title: "Volunteer, IEEE 6G Summit Singapore", period: "2025, 2026" },
  { title: "Member, Google Developer Group and NVIDIA 6G Developer Program", period: "2026 – present" },
  { title: "Session Chair, IEEE VTC2024-Spring", period: "2024" }
];

export const reviewing = "Reviewer for IEEE JSAC, TWC, TCOM, TSC, WCL and CL, IEEE ICC and WCNC, and Springer Nature.";

export const teaching = [
  "IE2110 Signals & Systems",
  "EE3180 Design & Innovation Project",
  "EE6008 Collaborative Research & Development Project"
];

export const mentoring =
  "I have mentored M.Sc. dissertation students at NTU in wireless AI and systems. Mentees have gone on to industry R&D at AMD and to a Ph.D. program at CUHK-Shenzhen.";
