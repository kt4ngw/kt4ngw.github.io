

// lib/venueMap.ts
export const venueMap: Record<string, string> = {
  'IEEE Trans. Mobile Comput.': 'IEEE Transactions on Mobile Computing',
  'IEEE Trans. Pattern Anal. Mach. Intell.': 'IEEE Transactions on Pattern Analysis and Machine Intelligence',
  'IEEE J. Sel. Areas Commun.': 'IEEE Journal on Selected Areas in Communications',
  'Proc. IEEE ICC': 'IEEE International Conference on Communications',
  'Proc. IEEE INFOCOM': 'IEEE International Conference on Computer Communications',
  'Proc. ACM MobiCom': 'ACM International Conference on Mobile Computing and Networking',
};

// Short venue names, shown in bold after the full name, e.g. "IEEE Transactions on Mobile Computing (TMC)".
export const venueShort: Record<string, string> = {
  'IEEE Trans. Mobile Comput.': 'TMC',
  'IEEE Trans. Pattern Anal. Mach. Intell.': 'TPAMI',
  'IEEE J. Sel. Areas Commun.': 'JSAC',
  'Proc. IEEE ICC': 'ICC',
  'Proc. IEEE INFOCOM': 'INFOCOM',
  'Proc. ACM MobiCom': 'MobiCom',
};
