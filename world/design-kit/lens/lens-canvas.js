/* The dark optical lens for the canvas build. Replaces the rim drawn at the end of drawLens (the thick brass ring, the ten rivets, the handle and its red ball).
   Call drawLensBarrel(c,x,y,R,T) where the rim is drawn now; the glass, the glow and the collection seen through it stay as they are.
   Colours: INK #0B1020, BRASS #B98F3E, VIOLET #7B5CC4, SIGNAL #FF5A1F, PAPER #EFE8D8. */
function drawLensBarrel(c,x,y,R,T){
  c.save();
  c.strokeStyle="#0B1020";c.lineWidth=R*0.2;c.beginPath();c.arc(x,y,R,0,6.2832);c.stroke();            // the barrel, a dark band
  c.strokeStyle="#B98F3E";c.lineWidth=Math.max(1.5,R*0.025);c.beginPath();c.arc(x,y,R*0.9,0,6.2832);c.stroke(); // one thin brass line inside it
  c.strokeStyle="#7B5CC4";c.globalAlpha*=0.8;c.lineWidth=Math.max(1,R*0.012);c.beginPath();c.arc(x,y,R*0.8,0,6.2832);c.stroke();c.globalAlpha/=0.8;
  c.strokeStyle="#0B1020";c.lineWidth=Math.max(1.5,R*0.02);c.setLineDash([3,7]);c.lineDashOffset=-T*0.12;         // outer dotted ring, turning slowly
  c.beginPath();c.arc(x,y,R*1.14,0,6.2832);c.stroke();c.setLineDash([]);
  c.strokeStyle="rgba(239,232,216,.7)";c.lineCap="round";c.lineWidth=Math.max(2,R*0.03);                          // one highlight on the glass
  c.beginPath();c.arc(x,y,R*0.72,3.6,4.5);c.stroke();
  c.restore();
}
