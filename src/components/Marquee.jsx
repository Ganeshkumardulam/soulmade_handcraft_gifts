import { SparkleIcon } from './ui';

const WORDS = ['Resin Art', 'Pipe Cleaner Flowers', 'Mould Art', 'Handmade Crafts', 'Personalised Gifts', 'Made with Love'];

export default function Marquee() {
  const row = (hidden) => (
    <div className="marquee-row" aria-hidden={hidden || undefined}>
      {WORDS.map((w) => (
        <span key={w} className="marquee-item">
          <em>{w}</em>
          <SparkleIcon size={12} />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
