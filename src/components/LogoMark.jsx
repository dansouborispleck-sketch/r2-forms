// Litchi (coque verte, teinte du site) utilise comme marque. Resolution native faible :
// a n'afficher qu'en petite taille (24-48 px).
export default function LogoMark({ size = 32 }) {
  return (
    <img
      className="logo-mark"
      src={import.meta.env.BASE_URL + 'favicon-litchi.jpg'}
      alt=""
      width={size}
      height={size}
    />
  );
}
