import { DancerFigure } from "@/components/DancerFigure";
import { news, profile } from "@/data/profile";
import { publications } from "@/data/publications";

export function Home() {
  return (
    <main className="wrap home">
      <section className="opening">
        <DancerFigure />
        <div className="profile">
          {profile.photo && <img src={`./${profile.photo}`} alt={profile.name} width="144" height="144" />}
          <h1>{profile.name}</h1>
          <p className="name">{profile.role}</p>
          {profile.affiliation.map(line => (
            <p key={line} className="affiliation">
              {line}
            </p>
          ))}
          <ul className="links">
            <li>
              <a href={`mailto:${profile.email}`}>Email</a>
            </li>
            {profile.links.map(l => (
              <li key={l.url}>
                <a href={l.url}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="row">
        <h2>About</h2>
        <div className="prose">
          <p>
            I study how AI models can understand what happens in the physical world, and what must be sent for someone
            far away to experience it. I am advised by <a href="https://blogs.ntu.edu.sg/chau-yuen">Prof. Chau Yuen</a>{" "}
            and <a href="https://personal.ntu.edu.sg/dniyato/">Prof. Dusit Niyato</a>.
          </p>
          <p>
            My recent work asks how multimodal models can follow a physical event as it unfolds across several sensors,
            and whether vision-language models can reason about physics that a camera cannot capture. For the second
            question, I lead <a href="https://radiovista.github.io">RadioVISTA</a>, an open-source ray-tracing engine
            and benchmark.
          </p>
          <p>
            I received my B.E. in Communication Engineering from Beijing Jiaotong University in 2025, where I worked on
            multi-agent reinforcement learning with <a href="https://faculty.bjtu.edu.cn/8946/">Prof. Jiayi Zhang</a>{" "}
            and Prof. Bo Ai.
          </p>
        </div>
      </section>

      <section className="row">
        <h2>Selected work</h2>
        <ul className="selected">
          {publications
            .filter(p => p.highlight)
            .reverse()
            .map(p => (
              <li key={p.title}>
                <a href={`https://arxiv.org/abs/${p.arxiv}`}>{p.title}</a>
                <p>{p.highlight}</p>
              </li>
            ))}
        </ul>
      </section>

      <section className="row">
        <h2>News</h2>
        <ul className="news">
          {news.map(n => (
            <li key={n.title}>
              <time>{n.date}</time>
              <span>
                {n.url ? <a href={n.url}>{n.title}</a> : n.title} {n.text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="credit">© {profile.name}</p>
    </main>
  );
}
