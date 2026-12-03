import SPRITE from './spriteSvg.js';
export const Sprite = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: '<defs>' + SPRITE + '</defs>' }} />;
export const Ic = ({ id, className = '', style }) => <svg className={'ic ' + className} style={style} aria-hidden="true"><use href={'#s-' + id} /></svg>;
