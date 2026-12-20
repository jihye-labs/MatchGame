const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),game=$('#game'),main=$('main'),dialog=$('.dialog'),credits=$('#credits')
const art={
 sound:'M11 4 5 9H2v6h3l6 5Z M15 9q3 3 0 6 M18 5q7 7 0 14',
 mute:'M11 4 5 9H2v6h3l6 5Z M16 9l6 6m0-6-6 6',
 full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 shrink:'M9 3v6H3 M15 3v6h6 M21 15h-6v6 M3 15h6v6',
 home:'M2 11 12 3l10 8 M5 10v11h5v-7h4v7h5V10',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v.3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.2 12 14 M12 17v.1',
 dice:'M9 3Q10 1 12 2L21 8Q23 9 22 11L16 21Q15 23 13 22L3 16Q1 15 2 13Z M11 6v.3 M6.5 14v.3 M12 12v.3 M17.5 10v.3 M13.5 18v.3',
 touch:'M8 11V7a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v3-2a2 2 0 0 1 4 0v5q0 6-6 6h-2q-3 0-5-3l-4-5q1-3 5 0Z M4 8a6 6 0 0 1 12-2',
 focus:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 12h.1',
 lens:'M16 16l5 5M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0M8 10.5h5m-2.5-2.5v5',
 next:'M3 12h17M13 5l7 7-7 7',retry:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
 x:'M5 5l14 14M5 19 19 5',plus:'M5 12h14 M12 5v14',
 ok:'M3 12l6 6L21 5'
}
function icon(k,fill='none'){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="'+(k==='dice'?2.3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+art[k]+'"/></svg>'}
const N=i=>('0'+(i+1)).slice(-2)
