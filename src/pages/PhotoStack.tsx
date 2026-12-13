import first from './studio-first.jpg';
import notes from './studio-notes.jpg';
import detail from './studio-materials.jpg';
import desk from './studio-data.jpg';
import team from './studio-review.jpg';
import design from './studio-design.jpg';
import './album.css';

const sets = {
  login: [first, notes, 'Viết tiếp hành trình của bạn.'],
  register: [team, design, 'Mỗi dự án, một dấu ấn.'],
  recover: [desk, detail, 'Trở lại với hồ sơ của bạn.'],
};

export function PhotoStack({ mode }: { mode: keyof typeof sets }) {
  const [main, small, caption] = sets[mode];
  return (
    <figure className="auth-visual">
      <div className="photo-stack">
        <img src={main} alt="" className="auth-art" />
        <img src={small} alt="" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
