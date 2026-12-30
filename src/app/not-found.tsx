import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-head">
      <span className="eyebrow">404 · Static export</span>
      <h1>This route is not on the run sheet.</h1>
      <p>
        The demo only contains the five screens listed on the about page. Use the tabs below, or go back to
        the board.
      </p>
      <p style={{ marginTop: 16 }}>
        <Link className="chip is-active" href="/">
          Back to the board
        </Link>
      </p>
    </div>
  );
}
