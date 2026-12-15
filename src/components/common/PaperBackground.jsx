// Fixed, pointer-less paper grain behind the whole app (tiny inline SVG noise, ~3.5% opacity).
export default function PaperBackground() {
  return <div className="paper-grain" aria-hidden="true" />
}
