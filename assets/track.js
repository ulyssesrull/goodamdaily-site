/* GO:OD AM tracking. Meta pixel (dataset) goodamdaily.com, ID 2203400760364364.
   PageView on every page that loads this file.
   InitiateCheckout on any click to a Stripe checkout link.
   Lead on any form submit that has an email field.
   Purchase on the thank-you pages (they call gaTrack("Purchase") themselves). */
(function(){
  var PIXEL_ID = "2203400760364364";
  window.gaTrack = function(){};
  if(!PIXEL_ID) return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('init', '2190343718220864'); /* older goodamdaily.com pixel the ad account defaults to */
  fbq('track', 'PageView');
  var sent = {};
  window.gaTrack = function(ev, params, eventId){ try{ fbq('track', ev, params||{}, eventId?{eventID:eventId}:undefined); sent[ev]=Date.now(); }catch(e){} };
  function recent(ev){ return sent[ev] && Date.now()-sent[ev] < 1500; }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="buy.stripe.com"]');
    if(a && !recent('InitiateCheckout')) window.gaTrack('InitiateCheckout', {currency:'USD'});
  }, true);
  document.addEventListener('submit', function(e){
    var f = e.target;
    if(f && f.querySelector && f.querySelector('input[type="email"]') && !recent('Lead')) window.gaTrack('Lead');
  }, true);
})();
