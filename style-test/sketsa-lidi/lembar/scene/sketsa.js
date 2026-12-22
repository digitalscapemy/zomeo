// Lembaran watak: setiap saat satu isyarat tangan, berdiri + duduk (untuk memilih dan menyemak anatomi, bukan video)
const Q0 = new URLSearchParams(location.search).get('pose') || 'duduk';
const R = ['tenang','senyum','sinis','bosan','hairan','risau','marah','sedih','yakin','beku','terkejut','ketawa'], T = ['rehat','buka','terang','tunjuk','marah','peluk','pinggang','telefon','telefon2','telefonkejut','tengok','dagu','angkat','pegang','hulur','kejut','pipi','riba'];
const PEG = { pegang: 'mikrofon', telefon2: 'bantal', tengok: 'telefon', hulur: 'kertas' }, KIRI = [['pendek', 'kemeja', '#5B8C6E'], ['cacak', 'tshirt', '#E0A63B'], ['pendek', 'hoodie', '#3E7CB1']];
SKETSA({ tempat: { x: {} }, reaksi: false,
  watak: { a: { x: 145, y: 800, rambut: KIRI[1][0], baju: KIRI[1][1], warnaBaju: KIRI[1][2] }, b: { x: 395, y: 800, arah: -1, pose: Q0, kerusi: true, rambut: 'pendek', baju: 'kemeja', warnaBaju: '#5B8C6E' } },
  dialog: T.map((n, i) => ({ siapa: i % 2 ? 'b' : 'a', kata: `${n}. ${R[i % R.length]}.`, jeda: .1, lain: Object.fromEntries(['a', 'b'].map(k => [k, { rupa: R[i % R.length], tangan: n, pada: 0, pegang: PEG[n] || null }])) })) });
