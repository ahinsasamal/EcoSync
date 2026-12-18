import Topbar from "../components/Topbar";

export default function Dashboard({ title }) {
  return (
    <>
      <Topbar title={title} />
      <div className="page"><h3>{title} dashboard coming next</h3></div>
    </>
  );
}