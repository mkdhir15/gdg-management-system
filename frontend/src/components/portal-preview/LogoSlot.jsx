import { LOGO_URL } from '../../data/menteeDashboard';

export const LogoSlot = ({ logoUrl = LOGO_URL, className = '', style = {} }) => {
  const hasUrl = Boolean(logoUrl && logoUrl.trim() !== '');

  return (
    <div className={`gdgp-logo ${className}`} style={style}>
      {hasUrl ? (
        <img src={logoUrl} alt="GDG MMDU Logo" />
      ) : (
        <div className="gdgp-logo-ph">LOGO</div>
      )}
    </div>
  );
};
