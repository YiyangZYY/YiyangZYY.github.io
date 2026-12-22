/*
Papers and patents. A paper with a `highlight` also shows under Selected work on the home page.
*/

export type PubType = "preprint" | "journal" | "conference";

export interface Publication {
  type: PubType;
  title: string;
  /** Comma-separated; the site owner's name is emphasized automatically. */
  authors: string;
  venue: string;
  year: number;
  /** Volume, pages, or status. */
  detail?: string;
  arxiv?: string;
  /** Any extra links: DOI, code, project page. */
  links?: { label: string; url: string }[];
  award?: string;
  /** One sentence; a paper that has it is shown under Selected work on the home page. */
  highlight?: string;
}

// Newest first within each type.
export const publications: Publication[] = [
  // Preprints
  {
    type: "preprint",
    title: "Radio2Map: Reading 3D Cities from Sparse Radio Measurements with an Image Editor",
    authors: "Xin Li, Yiyang Zhu, Chau Yuen",
    venue: "arXiv preprint",
    year: 2026,
    arxiv: "2612.03464"
  },
  {
    type: "preprint",
    title: "Seeing the Invisible: How Vision-Language Models Read, Predict and Trace Radio Fields",
    authors: "Yiyang Zhu, Xin Li, Guangyuan Liu, Ziheng Liu, Jiayi Zhang, Chau Yuen",
    venue: "arXiv preprint",
    year: 2026,
    arxiv: "2611.28123",
    highlight:
      "Frontier models judge well where a radio field is strong, but fail to tell whether a single propagation path exists."
  },
  {
    type: "preprint",
    title: "From Points to Trajectories: Rethinking Multimodal Alignment for Physical Events",
    authors: "Yiyang Zhu, Guangyuan Liu, Jingdi Lei, Li Wei, Chau Yuen",
    venue: "arXiv preprint",
    year: 2026,
    arxiv: "2611.24249",
    highlight:
      "Shows that pooling a sequence into one embedding erases what tells two physical events apart, and restores it with a lightweight module."
  },
  {
    type: "preprint",
    title: "Event-Native Immersive Communication for 6G: From Multimodal Streams to Event Beliefs",
    authors: "Yiyang Zhu, Li Wei, Chau Yuen",
    venue: "arXiv preprint",
    year: 2026,
    arxiv: "2610.12270"
  },
  {
    type: "preprint",
    title:
      "Low-Complexity Multi-Agent Continual Learning for Stacked Intelligent Metasurface-Assisted Secure Communications",
    authors:
      "Yiyang Zhu, Enyu Shi, Jiayi Zhang, Ziheng Liu, Jiakang Zheng, Jiancheng An, Derrick Wing Kwan Ng, Bo Ai, Chau Yuen",
    venue: "arXiv preprint",
    year: 2026,
    arxiv: "2602.01653"
  },
  {
    type: "preprint",
    title: "Multi-Agent Reinforcement Learning in Wireless Distributed Networks for 6G",
    authors:
      "Jiayi Zhang, Ziheng Liu, Yiyang Zhu, Enyu Shi, Bokai Xu, Chau Yuen, Dusit Niyato, Mérouane Debbah, Shi Jin, Bo Ai, Xuemin (Sherman) Shen",
    venue: "arXiv preprint",
    year: 2025,
    arxiv: "2502.05812"
  },

  // Journal articles
  {
    type: "journal",
    title:
      "Joint Power Allocation and Phase Shift Design for Stacked Intelligent Metasurfaces-Aided Cell-Free Massive MIMO Systems With MARL",
    authors: "Yiyang Zhu, Jiayi Zhang, Enyu Shi, Ziheng Liu, Chau Yuen, Bo Ai",
    venue: "IEEE Transactions on Vehicular Technology",
    year: 2026,
    detail: "accepted",
    arxiv: "2502.19675"
  },
  {
    type: "journal",
    title: "MaLAM4Com: Multi-Agent Cooperative Large AI Models for Wireless Communications",
    authors: "Ziheng Liu, Jiayi Zhang, Yiyang Zhu, Enyu Shi, Bokai Xu, Dusit Niyato, Shi Jin, Bo Ai",
    venue: "IEEE Journal on Selected Areas in Communications",
    year: 2026,
    detail: "vol. 44, pp. 2889–2903"
  },
  {
    type: "journal",
    title:
      "Joint Precoding and AP Selection for Energy-Efficient RIS-Aided Cell-Free Massive MIMO With Multi-Agent Reinforcement Learning",
    authors: "Enyu Shi, Yiyang Zhu, Jiayi Zhang, Ziheng Liu, Chau Yuen, Derrick Wing Kwan Ng, Marco Di Renzo, Bo Ai",
    venue: "IEEE Transactions on Wireless Communications",
    year: 2026,
    detail: "vol. 25, pp. 14719–14733"
  },
  {
    type: "journal",
    title: "Performance Optimization of RIS-Aided Cell-Free Massive MIMO Systems With DRL Approach",
    authors: "Yu Lu, Jiayi Zhang, Yiyang Zhu, Jiakang Zheng, Dingcheng Yang, Derrick Wing Kwan Ng, Bo Ai",
    venue: "IEEE Transactions on Wireless Communications",
    year: 2026,
    detail: "vol. 25, pp. 6711–6728"
  },
  {
    type: "journal",
    title: "Beamforming Design for Beyond Diagonal RIS-Aided Cell-Free Massive MIMO Systems",
    authors: "Yizhuo Li, Jiakang Zheng, Bokai Xu, Yiyang Zhu, Jiayi Zhang, Dusit Niyato, Bo Ai",
    venue: "IEEE Wireless Communications Letters",
    year: 2026,
    detail: "vol. 15, pp. 740–744"
  },
  {
    type: "journal",
    title:
      "Robust Multidimensional Graph Neural Networks for Signal Processing in Wireless Communications With Edge-Graph Information Bottleneck",
    authors: "Ziheng Liu, Jiayi Zhang, Yiyang Zhu, Enyu Shi, Bo Ai",
    venue: "IEEE Transactions on Signal Processing",
    year: 2025,
    detail: "vol. 73, pp. 2688–2703"
  },
  {
    type: "journal",
    title: "Uplink Performance of Stacked Intelligent Metasurface-Enhanced Cell-Free Massive MIMO Systems",
    authors: "Enyu Shi, Jiayi Zhang, Yiyang Zhu, Jiancheng An, Chau Yuen, Bo Ai",
    venue: "IEEE Transactions on Wireless Communications",
    year: 2025,
    detail: "vol. 24, no. 5, pp. 3731–3746"
  },
  {
    type: "journal",
    title: "Mobile Cell-Free Massive MIMO With Multi-Agent Reinforcement Learning: A Scalable Framework",
    authors: "Ziheng Liu, Jiayi Zhang, Yiyang Zhu, Enyu Shi, Bo Ai",
    venue: "IEEE Transactions on Wireless Communications",
    year: 2025,
    detail: "vol. 24, no. 3, pp. 1817–1831"
  },
  {
    type: "journal",
    title:
      "Joint Precoding and Phase Shift Design for RIS-Aided Cell-Free Massive MIMO With Heterogeneous-Agent Trust Region Policy",
    authors: "Yiyang Zhu, Jiayi Zhang, Enyu Shi, Ziheng Liu, Chau Yuen, Dusit Niyato, Bo Ai",
    venue: "IEEE Transactions on Vehicular Technology",
    year: 2025,
    detail: "vol. 74, no. 1, pp. 1794–1799"
  },
  {
    type: "journal",
    title: "Cooperative Multi-Target Positioning for Cell-Free Massive MIMO With Multi-Agent Reinforcement Learning",
    authors: "Ziheng Liu, Jiayi Zhang, Enyu Shi, Yiyang Zhu, Derrick Wing Kwan Ng, Bo Ai",
    venue: "IEEE Transactions on Wireless Communications",
    year: 2024,
    detail: "vol. 23, no. 12, pp. 19034–19049"
  },
  {
    type: "journal",
    title:
      "Multi-Agent Reinforcement Learning-Based Joint Precoding and Phase Shift Optimization for RIS-Aided Cell-Free Massive MIMO Systems",
    authors: "Yiyang Zhu, Enyu Shi, Ziheng Liu, Jiayi Zhang, Bo Ai",
    venue: "IEEE Transactions on Vehicular Technology",
    year: 2024,
    detail: "vol. 73, no. 9, pp. 14015–14020"
  },

  // Conference papers
  {
    type: "conference",
    title:
      "WirelessMathLM: Teaching Mathematical Reasoning for LLMs in Wireless Communications With Reinforcement Learning",
    authors: "Xin Li, Mengbing Liu, Yiyang Zhu, Wenhe Zhang, Li Wei, Jiancheng An, Chau Yuen",
    venue: "NeurIPS",
    year: 2026
  },
  {
    type: "conference",
    title: "HoloRoPE: Holographic RoPE for Hierarchical Wireless Foundation Models",
    authors: "Ziheng Liu, Haoyu Wang, Bokai Xu, Chen Zhang, Yiyang Zhu, Jiayi Zhang",
    venue: "ICLR",
    year: 2027
  },
  {
    type: "conference",
    title: "Scaling Law for Large Wireless Models",
    authors: "Ziheng Liu, Jiayi Zhang, Haoyu Wang, Bokai Xu, Chen Zhang, Yiyang Zhu, Enyu Shi",
    venue: "AAAI",
    year: 2026,
    detail: "vol. 40, no. 28, pp. 24017–24025"
  },
  {
    type: "conference",
    title: "Uplink Performance of Stacked Intelligent Metasurface-Enhanced Cell-Free Massive MIMO Systems",
    authors: "Enyu Shi, Jiayi Zhang, Yiyang Zhu, Jiancheng An, Chau Yuen, Bo Ai",
    venue: "WCSP",
    year: 2024,
    award: "Best Paper Award"
  },
  {
    type: "conference",
    title:
      "Distributed Collaborative User Positioning for Cell-Free Massive MIMO With Multi-Agent Reinforcement Learning",
    authors: "Ziheng Liu, Jiayi Zhang, Enyu Shi, Yiyang Zhu, Derrick Wing Kwan Ng, Bo Ai",
    venue: "IEEE SPAWC",
    year: 2024,
    detail: "pp. 466–470"
  },
  {
    type: "conference",
    title: "Uplink Performance and Beamforming Design of SIM-Enhanced Cell-Free Massive MIMO Systems",
    authors: "Enyu Shi, Jiayi Zhang, Yiyang Zhu, Ziheng Liu, Jiancheng An, Chau Yuen, Bo Ai",
    venue: "IEEE VTS APWCS",
    year: 2024,
    detail: "pp. 1–5"
  },
  {
    type: "conference",
    title: "Performance Analysis of RIS-Aided MISO Systems With EMI and Channel Aging",
    authors: "Taoyu Song, Enyu Shi, Yu Lu, Yiyang Zhu, Jiayi Zhang, Bo Ai",
    venue: "IEEE VTC2024-Spring",
    year: 2024,
    detail: "pp. 1–5"
  }
];

export const patents = [
  { title: "RIS-Aided Access Point Selection and Precoding Design for Cell-Free Massive MIMO Systems", period: "2024" },
  { title: "Joint Precoding and Phase Shift Optimization for RIS-Aided Cell-Free Massive MIMO Systems", period: "2024" }
];
