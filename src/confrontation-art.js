// Illustrations approuvées, par identifiant stable de saison et de rang.
import {confrontationId} from './confrontation-progress.js';
export const confrontationArtworks=Object.freeze({
  "marches-de-verre/initiation/1": "confrontations/marches-de-verre/initiation-01.png",
  "marches-de-verre/initiation/2": "confrontations/marches-de-verre/initiation-02.png",
  "marches-de-verre/initiation/3": "confrontations/marches-de-verre/initiation-03.png",
  "marches-de-verre/initiation/4": "confrontations/marches-de-verre/initiation-04.png",
  "marches-de-verre/initiation/5": "confrontations/marches-de-verre/initiation-05.png",
  "marches-de-verre/initiation/6": "confrontations/marches-de-verre/initiation-06.png",
  "marches-de-verre/initiation/7": "confrontations/marches-de-verre/initiation-07.png",
  "marches-de-verre/initiation/8": "confrontations/marches-de-verre/initiation-08.png",
  "marches-de-verre/initiation/9": "confrontations/marches-de-verre/initiation-09.png",
  "marches-de-verre/initiation/10": "confrontations/marches-de-verre/initiation-10.png",
  "marches-de-verre/aventure/1": "confrontations/marches-de-verre/aventure-01.png",
  "marches-de-verre/aventure/4": "confrontations/marches-de-verre/aventure-04.png",
  "marches-de-verre/maitrise/10": "confrontations/marches-de-verre/maitrise-10.png"
});
export function confrontationArtworkPath(rank){
 if(!Number.isInteger(rank)||rank<0||rank>=30)return null;
 return confrontationArtworks[confrontationId(rank)]??null;
}
