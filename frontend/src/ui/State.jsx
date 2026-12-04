export function Pending({ resource }) {
  if (resource.status === "loading") return <p className="empty">Зареждане</p>;
  if (resource.status === "forbidden") return <p className="empty">Нямаш достъп до тези данни</p>;
  return (
    <div className="empty">
      <p>Данните не се заредиха</p>
      <button className="quiet" type="button" onClick={resource.retry}>Опитай отново</button>
    </div>
  );
}
