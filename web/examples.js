/* Synthetic, read-only browser examples. No example is written into the personal journal. */
(function(){
  'use strict';
  var play={id:'example-play',device:'PLAY',racketModel:'Babolat Pure Drive Play',started:'2025-03-08T10:15:00',seconds:840,shots:18,strokes:[],markers:[],rowCount:19,markerCount:1,unknownCount:0};
  var kinds=['serve','serve','forehand','backhand','volley','forehand','serve','backhand','forehand','smash','backhand','dropShot','forehand','serve','forehand','volley','backhand','forehand'];
  var times=[34,41,43,46,49,82,184,187,190,192,251,254,422,650,652,655,658,788];
  var zones=['center','head','left','center','right','handle','center','center','left'];
  var spins=['flat','withSpin','topspin','slice','flat','topspin'];
  kinds.forEach(function(k,i){
    var s={rowIndex:i<12?i:i+1,kind:k,zone:zones[i%zones.length],spin:spins[i%spins.length],powerPct:(i*17+31)%85,spinPct:(i*7+15)%80,at:times[i]};
    if(k==='serve'){s.speedKmh=94+i*2;s.sourceSpeedKmh=s.speedKmh;}
    play.strokes.push(s);
  });play.markers.push({rowIndex:12,at:355,kindCode:10});
  var motions=['backhand','forehand','serve','forehand','volley','backhand','forehand','smash','forehand','backhand','serve','forehand'].map(function(shot,i){
    return {shot:shot,spin:['FLAT','LIFTED','SLICED','UNSPECIFIED'][i%4],speed:32+i*2.2};
  });
  var pop={id:'example-pop',device:'POP',started:'2025-03-09T16:30:00',seconds:720,shots:motions.length,strokes:[],archivedPiq:4135,
    pop:{piq_score:4135,max_piq_score:5020,best_rally:4,effective_playing_time:214000,max_racket_speed:56.2,
      swing_entity_avg_json:{speedScore:1620,effectScore:1185,styleScore:1330},swing_entity_max_json:{speedScore:1810,effectScore:1640,styleScore:1570},motions:motions,
      activity_statistics_spin_json:[{motionType:'forehand',spinType:'LIFTED',count:3}]}};
  window.TennisTraceExamples={play:play,pop:pop};
})();
