export function LinkButton({ to, children, secondary = false }) {
  return <a className={'button' + (secondary ? ' secondary' : '')} href={'#' + to}>{children}</a>
}

export function Page({ category, title, description, children, className = '', breadcrumb }) {
  return <section className={className}>
    {breadcrumb}
    {category && <p className="eyebrow">{category}</p>}
    <h1>{title}</h1>
    {description && <p className="lede">{description}</p>}
    {children}
  </section>
}

export function Panel({ children, className = '' }) {
  return <div className={'panel ' + className}>{children}</div>
}
