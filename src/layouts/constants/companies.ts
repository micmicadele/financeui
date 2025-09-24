import EGIcon from 'src/assets/eg.png';
import BVIcon from 'src/assets/batven.png';
import PLMIIcon from 'src/assets/plmi.png';
import ECCIcon from 'src/assets/ecc.png';
import CHAPELSIcon from 'src/assets/chapels.png';
import PAWIcon from 'src/assets/pet.png';

export const companies = [
  {
    name: 'Eternal Gardens',
    logo: EGIcon,
    value: 'EGMPC',
    color: '#21ba45',
    disabled: false,
  },

  {
    name: 'Eternal Chapels',
    logo: CHAPELSIcon,
    value: 'CHAPELS',
    color: '#21ba45',
    disabled: true,
  },
  {
    name: 'Eternal Crematory',
    logo: ECCIcon,
    value: 'CREMATORY',
    color: '#21ba45',
    disabled: true,
  },
  {
    name: 'Eternal Paw',
    logo: PAWIcon,
    value: 'PAW',
    color: '#c10015',
    disabled: true,
  },
  {
    name: 'Batangas Ventures',
    logo: BVIcon,
    value: 'VENTURES',
    color: '#1976d2',
    disabled: true,
  },
  {
    name: 'Prime Legacy Motors',
    logo: PLMIIcon,
    value: 'PLMI',
    color: '#1d1d1d',
    disabled: true,
  },
];
