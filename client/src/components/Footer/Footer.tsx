import "./Footer.css";

type FooterProps = {
  name: string;
  role: string;
};

export function Footer({ name, role }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-info">
            <h2>{name}</h2>
            <p>{role}</p>
          </div>

          <nav aria-label="Footer navigation">
            <a href="#home">Home</a>
            <a href="#skills">Skills</a>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            © {currentYear} {name}. Built with React & TypeScript.
          </p>
        </div>
      </div>
    </footer>
  );
}
