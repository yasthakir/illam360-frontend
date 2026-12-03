import hero from './img/hero.jpg';
import technician from './img/technician.jpg';
import packages from './img/packages.jpg';
import temple from './img/temple.jpg';
import living from './img/living.jpg';
import popCleaning from './img/pop-cleaning.jpg';
import popElectrical from './img/pop-electrical.jpg';
import popPlumbing from './img/pop-plumbing.jpg';
import popAc from './img/pop-ac.jpg';
import popPainting from './img/pop-painting.jpg';

export const IMG = { hero, technician, packages, temple, living, 'pop-cleaning': popCleaning, 'pop-electrical': popElectrical, 'pop-plumbing': popPlumbing, 'pop-ac': popAc, 'pop-painting': popPainting };
/** services.js stores the file name, e.g. "pop-ac.jpg". */
export const svcImg = (file) => IMG[String(file).replace('.jpg', '')];
