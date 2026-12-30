// ==UserScript==
// @name         网页转手机 · 二维码速传
// @namespace    qrcode-page
// @version      1.0.0
// @description  点悬浮按钮 / Alt+点击链接 / 划选文字 / Alt+Q，把当前页、页面内链接、选中文字或剪贴板内容变成二维码，手机扫码继续看
// @match        *://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_setClipboard
// ==/UserScript==

/*! qrcode-generator 2.0.4 | (c) 2009 Kazuhiko Arase | MIT License | https://github.com/kazuhikoarase/qrcode-generator */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(o*r,n*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});

(function () {
  'use strict';

  /* ============================================================
   * 常量
   * ============================================================ */
  const K_SETTINGS = 'qrshare.settings.v1';
  const K_POS = 'qrshare.pos.v1';
  const MAX_BYTES = 2953;
  const CAP = { L: 2953, M: 2331, Q: 1663, H: 1273 };
  const MAX_LINKS = 300;
  const EC_VALUES = ['auto', 'L', 'M', 'Q', 'H'];
  const DEFAULT_SETTINGS = { showFab: true, altClick: true, selectionPill: true, hotkeys: true, ec: 'auto' };
  const SOURCE_LABEL = { page: '当前页面', link: '页面链接', selection: '选中文字', clipboard: '剪贴板' };
  const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif';

  const encoder = new TextEncoder();
  /* 用标准 TextEncoder 接管 UTF-8 编码，中文、emoji 均按 UTF-8 字节写入二维码 */
  qrcode.stringToBytes = function (s) { return Array.from(encoder.encode(s)); };

  /* ============================================================
   * 小工具
   * ============================================================ */
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtStamp() {
    const d = new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
  }
  function ellipsis(s, n) { return s.length > n ? s.slice(0, n) + '…' : s; }
  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true;
    return !!(el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
  }

  /* ============================================================
   * GM 存储
   * ============================================================ */
  function gmGet(key, def) {
    try {
      if (typeof GM_getValue !== 'function') return def;
      const v = GM_getValue(key, undefined);
      return v === undefined ? def : v;
    } catch (e) { return def; }
  }
  function gmSet(key, val) {
    try {
      if (typeof GM_setValue !== 'function') return false;
      GM_setValue(key, val);
      return true;
    } catch (e) { return false; }
  }

  /* ============================================================
   * 设置
   * ============================================================ */
  let settings = (function () {
    const saved = gmGet(K_SETTINGS, null);
    const s = Object.assign({}, DEFAULT_SETTINGS, (saved && typeof saved === 'object') ? saved : {});
    if (EC_VALUES.indexOf(s.ec) < 0) s.ec = 'auto';
    return s;
  })();
  function saveSettings() {
    gmSet(K_SETTINGS, {
      showFab: !!settings.showFab, altClick: !!settings.altClick,
      selectionPill: !!settings.selectionPill, hotkeys: !!settings.hotkeys, ec: settings.ec
    });
  }

  /* ============================================================
   * 运行时状态
   * ============================================================ */
  const ui = { open: null, tab: null, token: 0, linksInfo: null, filter: '', lastQr: null, lastText: '' };
  let host = null, root = null, lastFocus = null, pillContent = null;
  const els = {};

  /* ============================================================
   * 样式（Shadow DOM 内，固定亮色面板：白底黑码最适合扫码）
   * ============================================================ */
  const CSS_TEXT = `
    [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; text-align: inherit; }
    input, select { font: inherit; color: inherit; }
    .qs-fab { position: fixed; right: 18px; bottom: 22px; width: 40px; height: 40px; border-radius: 50%; background: #111827; color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(0,0,0,.28), inset 0 0 0 1px rgba(255,255,255,.5); opacity: .74; transition: opacity .18s, background .15s, transform .15s; touch-action: none; cursor: pointer; pointer-events: auto; z-index: 3; }
    .qs-fab:hover { opacity: 1; background: #2563eb; }
    .qs-fab.qs-idle { opacity: .34; }
    .qs-fab.qs-idle:hover { opacity: 1; }
    .qs-fab.qs-dragging { opacity: 1; background: #2563eb; cursor: grabbing; transform: scale(1.04); }
    .qs-fab svg { display: block; width: 20px; height: 20px; }
    .qs-pill { position: fixed; left: 0; top: 0; height: 28px; padding: 0 11px; border-radius: 999px; background: #111827; color: #fff; font: 500 12px/28px ${FONT}; box-shadow: 0 4px 14px rgba(0,0,0,.3), inset 0 0 0 1px rgba(255,255,255,.18); white-space: nowrap; pointer-events: auto; z-index: 4; }
    .qs-pill:hover { background: #2563eb; }
    .qs-backdrop { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; padding: 16px; pointer-events: auto; z-index: 2; }
    .qs-panel { width: min(420px, 94vw); max-height: calc(100vh - 32px); overflow: auto; background: #fff; color: #111827; border-radius: 16px; padding: 14px 18px 16px; box-shadow: 0 24px 70px rgba(0,0,0,.4); font: 400 13px/1.5 ${FONT}; color-scheme: light; outline: none; }
    .qs-head { display: flex; align-items: center; gap: 8px; }
    .qs-tabs { display: flex; gap: 2px; padding: 3px; background: #f3f4f6; border-radius: 10px; flex-wrap: wrap; }
    .qs-tab { height: 28px; padding: 0 10px; border-radius: 7px; font-size: 12.5px; color: #4b5563; white-space: nowrap; }
    .qs-tab:hover { color: #111827; }
    .qs-tab.qs-active { background: #fff; color: #111827; font-weight: 500; box-shadow: 0 1px 2px rgba(0,0,0,.14); }
    .qs-count { font-size: 11px; color: #9ca3af; font-weight: 400; margin-left: 3px; }
    .qs-close { margin-left: auto; width: 28px; height: 28px; border-radius: 8px; font-size: 18px; line-height: 26px; color: #6b7280; flex: none; }
    .qs-close:hover { background: #f3f4f6; color: #111827; }
    .qs-h2 { margin: 0; font-size: 15px; font-weight: 500; }
    .qs-srcrow { display: flex; align-items: center; gap: 8px; margin-top: 12px; min-height: 22px; }
    .qs-chip { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 999px; background: #eff6ff; color: #1d4ed8; font-size: 11.5px; white-space: nowrap; }
    .qs-chip:empty { display: none; }
    .qs-meta { margin-left: auto; font-size: 11.5px; color: #6b7280; white-space: nowrap; }
    .qs-back { height: 22px; padding: 0 8px; border-radius: 999px; background: #f3f4f6; color: #374151; font-size: 11.5px; white-space: nowrap; }
    .qs-back:hover { background: #e5e7eb; }
    .qs-qrbox { display: flex; justify-content: center; align-items: center; padding: 10px 0 2px; min-height: 180px; }
    .qs-qrbox svg { display: block; border-radius: 6px; }
    .qs-content { display: flex; align-items: center; gap: 8px; margin-top: 10px; padding: 8px 10px; background: #f9fafb; border: 1px solid #eef0f3; border-radius: 10px; }
    .qs-text { flex: 1; min-width: 0; font-size: 12.5px; color: #111827; word-break: break-all; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .qs-copy { flex: none; height: 26px; padding: 0 9px; border-radius: 7px; border: 1px solid #e5e7eb; background: #fff; color: #374151; font-size: 12px; }
    .qs-copy:hover { border-color: #2563eb; color: #1d4ed8; }
    .qs-actions { display: flex; gap: 8px; margin-top: 12px; }
    .qs-btn { flex: 1; height: 36px; border-radius: 10px; border: 1px solid #e5e7eb; background: #fff; color: #111827; font-size: 13px; padding: 0 10px; white-space: nowrap; text-align: center; }
    .qs-btn:hover:not(:disabled) { border-color: #2563eb; color: #1d4ed8; }
    .qs-btn:disabled { opacity: .5; cursor: default; }
    .qs-btn-primary { background: #2563eb; border-color: #2563eb; color: #fff; }
    .qs-btn-primary:hover:not(:disabled) { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
    .qs-status { margin-top: 10px; text-align: center; font-size: 11.5px; color: #6b7280; }
    .qs-filter { width: 100%; height: 34px; margin-top: 12px; padding: 0 10px; border: 1px solid #e5e7eb; border-radius: 9px; background: #fff; outline: none; font-size: 13px; }
    .qs-filter:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,.14); }
    .qs-scroll { margin-top: 8px; max-height: min(46vh, 350px); overflow: auto; border: 1px solid #f0f1f3; border-radius: 10px; }
    .qs-link { display: block; width: 100%; padding: 8px 10px; border-bottom: 1px solid #f3f4f6; text-align: left; }
    .qs-link:last-child { border-bottom: 0; }
    .qs-link:hover { background: #f8fafc; }
    .qs-link-title { display: block; font-size: 13px; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .qs-link-url { display: block; margin-top: 1px; font-size: 11.5px; color: #6b7280; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .qs-note { padding: 8px 2px 0; font-size: 11.5px; color: #6b7280; }
    .qs-note:empty { display: none; }
    .qs-empty { padding: 26px 12px; text-align: center; font-size: 12.5px; color: #6b7280; line-height: 1.7; }
    .qs-errbox { margin-top: 12px; padding: 10px 12px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; }
    .qs-errbox.qs-info { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
    .qs-errtitle { font-size: 13px; font-weight: 500; }
    .qs-errdetail { margin-top: 3px; font-size: 12px; line-height: 1.55; opacity: .92; }
    .qs-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f1f3f5; font-size: 13px; cursor: pointer; }
    .qs-row input[type="checkbox"] { width: 16px; height: 16px; accent-color: #2563eb; flex: none; cursor: pointer; }
    .qs-row-plain { cursor: default; }
    .qs-select { height: 32px; max-width: 230px; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; padding: 0 8px; font-size: 12.5px; }
    .qs-hint { margin: 12px 0 0; font-size: 12px; color: #6b7280; line-height: 1.65; }
  `;

  /* ============================================================
   * UI 模板
   * ============================================================ */
  const TEMPLATE = `
<div class="qs-backdrop" id="backdrop" hidden>
  <div class="qs-panel" id="panel" role="dialog" aria-label="二维码速传" tabindex="-1">
    <div class="qs-head">
      <div class="qs-tabs" id="tabs" role="tablist">
        <button type="button" class="qs-tab" data-tab="page" role="tab">当前页面</button>
        <button type="button" class="qs-tab" data-tab="links" role="tab">本页链接<span class="qs-count" id="linksCount"></span></button>
        <button type="button" class="qs-tab" data-tab="clipboard" role="tab">剪贴板</button>
      </div>
      <button type="button" class="qs-close" data-close aria-label="关闭">×</button>
    </div>
    <div class="qs-qrview" id="qrview">
      <div class="qs-srcrow">
        <button type="button" class="qs-back" id="btnBack" hidden>← 返回列表</button>
        <span class="qs-chip" id="srcChip"></span>
        <span class="qs-meta" id="qrMeta"></span>
      </div>
      <div class="qs-qrbox" id="qrBox"></div>
      <div class="qs-content">
        <span class="qs-text" id="qrText"></span>
        <button type="button" class="qs-copy" id="btnCopyInline">复制</button>
      </div>
      <div class="qs-actions">
        <button type="button" class="qs-btn qs-btn-primary" id="btnCopy">复制内容</button>
        <button type="button" class="qs-btn" id="btnPng">下载 PNG</button>
      </div>
      <div class="qs-status" id="qrStatus"></div>
    </div>
    <div class="qs-listview" id="listview" hidden>
      <input type="text" class="qs-filter" id="linkFilter" placeholder="过滤链接文字或地址…" autocomplete="off" spellcheck="false">
      <div class="qs-scroll" id="linkScroll"></div>
      <div class="qs-note" id="linkNote"></div>
    </div>
    <div class="qs-errview" id="errview" hidden>
      <div class="qs-srcrow"><span class="qs-chip" id="errChip"></span></div>
      <div class="qs-errbox" id="errBox"></div>
      <div class="qs-content" id="errContentRow" hidden>
        <span class="qs-text" id="errText"></span>
        <button type="button" class="qs-copy" id="btnCopyErr">复制</button>
      </div>
    </div>
  </div>
  <div class="qs-panel qs-settings" id="settingsPanel" role="dialog" aria-label="二维码速传设置" tabindex="-1" hidden>
    <div class="qs-head">
      <h2 class="qs-h2">二维码速传 · 设置</h2>
      <button type="button" class="qs-close" data-close aria-label="关闭">×</button>
    </div>
    <label class="qs-row"><span>悬浮按钮</span><input type="checkbox" id="setFab"></label>
    <label class="qs-row"><span>Alt + 点击链接出码</span><input type="checkbox" id="setAlt"></label>
    <label class="qs-row"><span>划选文字显示浮标</span><input type="checkbox" id="setPill"></label>
    <label class="qs-row"><span>快捷键（Alt+Q / Alt+Shift+Q）</span><input type="checkbox" id="setKeys"></label>
    <label class="qs-row"><span>默认纠错等级</span>
      <select class="qs-select" id="setEc">
        <option value="auto">自动（H 起，超出容量自动降级）</option>
        <option value="H">H（约 30%）</option>
        <option value="Q">Q（约 25%）</option>
        <option value="M">M（约 15%）</option>
        <option value="L">L（约 7%）</option>
      </select>
    </label>
    <div class="qs-row qs-row-plain"><button type="button" class="qs-btn" id="btnResetPos">重置悬浮按钮位置</button></div>
    <p class="qs-hint">Alt + 点击页面内任意链接：不跳转，直接显示该链接二维码。划选文字或链接：点浮标出码。快捷键：Alt+Q 当前页、Alt+Shift+Q 剪贴板内容（输入框聚焦时不触发）。</p>
  </div>
</div>
<button type="button" class="qs-fab" id="fab" aria-label="生成二维码" title="点击生成当前页二维码；Alt+点击链接、划选文字也能出码"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="6" y="6" width="1.5" height="1.5" fill="currentColor"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="16.5" y="6" width="1.5" height="1.5" fill="currentColor"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="6" y="16.5" width="1.5" height="1.5" fill="currentColor"/><rect x="14" y="14" width="2" height="2" fill="currentColor"/><rect x="18.5" y="14" width="2" height="2" fill="currentColor"/><rect x="14" y="18.5" width="2" height="2" fill="currentColor"/><rect x="17.5" y="17.5" width="3" height="3" rx="0.5" fill="currentColor"/></svg></button>
<button type="button" class="qs-pill" id="selPill" hidden>二维码</button>
`;

  /* ============================================================
   * 二维码生成与渲染
   * ============================================================ */
  function generateQr(text) {
    if (!text) return { ok: false, title: '没有可编码的内容', detail: '剪贴板或选区为空。' };
    const bytes = encoder.encode(text).length;
    if (bytes > MAX_BYTES) {
      return { ok: false, title: '内容过长（' + bytes + ' 字节）', detail: '二维码最大容量为 ' + MAX_BYTES + ' 字节（纠错 L 级），请缩短内容后重试。' };
    }
    const levels = settings.ec === 'auto' ? ['H', 'Q', 'M', 'L'] : [settings.ec];
    for (let i = 0; i < levels.length; i++) {
      const ec = levels[i];
      try {
        const qr = qrcode(0, ec);
        qr.addData(text, 'Byte');
        qr.make();
        const n = qr.getModuleCount();
        return { ok: true, qr: qr, ec: ec, n: n, version: (n - 17) / 4, bytes: bytes, downgraded: settings.ec === 'auto' && i > 0 };
      } catch (e) { /* 当前等级容量不足，尝试下一级 */ }
    }
    if (settings.ec !== 'auto') {
      return { ok: false, title: '内容过长（' + bytes + ' 字节）', detail: '当前固定为 ' + settings.ec + ' 级，最多容纳 ' + CAP[settings.ec] + ' 字节；可在设置中改为「自动」或更低等级。' };
    }
    return { ok: false, title: '无法生成二维码', detail: '内容长度 ' + bytes + ' 字节，超出可编码范围。' };
  }

  /* 屏幕扫码用的显示尺寸：模块越多码越大，限制在面板宽度和视口高度内 */
  function qrDisplaySize(n) {
    const N = n + 8;
    const widthCap = Math.min(372, Math.max(220, Math.round(window.innerWidth * 0.86) - 56));
    const lo = Math.min(264, widthCap);
    let size = Math.max(lo, Math.min(Math.round(N * 2.2), widthCap));
    size = Math.min(size, Math.max(168, Math.round(window.innerHeight * 0.5)));
    return size;
  }

  function buildSvg(qr, sizePx) {
    const n = qr.getModuleCount();
    const M = 4;
    const N = n + 2 * M;
    let d = '';
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!qr.isDark(r, c)) { c++; continue; }
        const s = c;
        while (c < n && qr.isDark(r, c)) c++;
        d += 'M' + (s + M) + ' ' + (r + M) + 'h' + (c - s) + 'v1h' + (s - c) + 'z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + N + ' ' + N + '" width="' + sizePx + '" height="' + sizePx + '" shape-rendering="crispEdges" role="img" aria-label="二维码"><rect width="' + N + '" height="' + N + '" fill="#ffffff"/><path d="' + d + '" fill="#111111"/></svg>';
  }

  function buildCanvas(qr, target) {
    const n = qr.getModuleCount();
    const M = 4;
    const N = n + 2 * M;
    const cell = Math.max(2, Math.round(target / N));
    const size = cell * N;
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#111111';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (qr.isDark(r, c)) ctx.fillRect((c + M) * cell, (r + M) * cell, cell, cell);
      }
    }
    return cv;
  }

  /* ============================================================
   * 剪贴板 / 复制 / 下载
   * ============================================================ */
  async function readClipboardText() {
    try {
      if (navigator.clipboard && window.isSecureContext && navigator.clipboard.readText) {
        const t = await navigator.clipboard.readText();
        if (typeof t === 'string') return t;
      }
    } catch (e) { /* 没有权限或非安全上下文，尝试旧接口 */ }
    try {
      if (typeof GM_getClipboard === 'function') {
        const t = await Promise.resolve(GM_getClipboard());
        if (typeof t === 'string') return t;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function copyText(text) {
    const fallback = function () {
      try {
        if (typeof GM_setClipboard === 'function') { GM_setClipboard(text, 'text'); return true; }
      } catch (e) { /* ignore */ }
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (e) { return false; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, fallback);
    }
    return Promise.resolve(fallback());
  }

  function flashBtn(btn, text) {
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = text;
    clearTimeout(btn._t);
    btn._t = setTimeout(function () {
      btn.textContent = btn.dataset.label;
      btn.dataset.label = '';
    }, 1400);
  }
  function resetBtn(btn, label) {
    if (!btn) return;
    clearTimeout(btn._t);
    btn.dataset.label = '';
    btn.textContent = label;
  }
  function copyWithFeedback(btn, text) {
    copyText(text).then(function (ok) { flashBtn(btn, ok ? '已复制' : '复制失败'); });
  }

  function downloadPng() {
    const gen = ui.lastQr;
    if (!gen || !gen.ok) return;
    const cv = buildCanvas(gen.qr, 1024);
    cv.toBlob(function (blob) {
      if (!blob) { flashBtn(els.btnPng, '生成失败'); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrcode-' + fmtStamp() + '.png';
      a.style.display = 'none';
      host.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      flashBtn(els.btnPng, '已开始下载');
    }, 'image/png');
  }

  /* ============================================================
   * 本页链接收集与列表
   * ============================================================ */
  function collectLinks() {
    const items = [];
    const seen = new Set();
    let truncated = false;
    const anchors = document.querySelectorAll('a[href]');
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const raw = a.getAttribute('href');
      if (!raw || raw === '#' || /^javascript:/i.test(raw)) continue;
      let href;
      try { href = a.href; } catch (e) { continue; }
      if (!/^https?:\/\//i.test(href)) continue;
      if (seen.has(href)) continue;
      let label = '';
      try { label = (a.innerText || '').replace(/\s+/g, ' ').trim(); } catch (e) { label = ''; }
      if (!label) {
        const img = a.querySelector('img[alt]');
        if (img) label = String(img.getAttribute('alt') || '').replace(/\s+/g, ' ').trim();
      }
      if (!label) label = String(a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      if (!label) label = String(a.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
      seen.add(href);
      items.push({ idx: items.length, href: href, label: label || href });
      if (items.length >= MAX_LINKS) { truncated = i < anchors.length - 1; break; }
    }
    return { items: items, total: items.length, truncated: truncated };
  }

  function renderLinkList() {
    const info = ui.linksInfo || { items: [], total: 0, truncated: false };
    const q = String(ui.filter || '').trim().toLowerCase();
    const items = q
      ? info.items.filter(function (it) { return it.label.toLowerCase().indexOf(q) >= 0 || it.href.toLowerCase().indexOf(q) >= 0; })
      : info.items;
    const box = els.linkScroll;
    box.textContent = '';
    if (!items.length) {
      const e = document.createElement('div');
      e.className = 'qs-empty';
      e.textContent = info.items.length ? '没有匹配的链接' : '本页没有可用的 HTTP 链接';
      box.appendChild(e);
    } else {
      const frag = document.createDocumentFragment();
      items.forEach(function (it) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qs-link';
        b.dataset.idx = String(it.idx);
        b.title = it.href;
        const t = document.createElement('span');
        t.className = 'qs-link-title';
        t.textContent = it.label;
        const u = document.createElement('span');
        u.className = 'qs-link-url';
        u.textContent = it.href;
        b.appendChild(t);
        b.appendChild(u);
        frag.appendChild(b);
      });
      box.appendChild(frag);
    }
    let note = '';
    if (info.truncated) note = '仅列出前 ' + MAX_LINKS + ' 条（本页链接更多）';
    else if (items.length) note = '共 ' + items.length + ' 条' + (q ? '（已过滤）' : '');
    els.linkNote.textContent = note;
  }

  /* ============================================================
   * 面板与视图
   * ============================================================ */
  function showView(name) {
    els.qrview.hidden = name !== 'qr';
    els.listview.hidden = name !== 'list';
    els.errview.hidden = name !== 'err';
  }

  function renderTabs() {
    els.linksCount.textContent = ui.linksInfo ? String(ui.linksInfo.total) : '';
    const btns = els.tabs.querySelectorAll('.qs-tab');
    for (let i = 0; i < btns.length; i++) {
      const on = btns[i].getAttribute('data-tab') === ui.tab;
      btns[i].classList.toggle('qs-active', on);
      btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  function ensureOpen() {
    if (ui.open !== 'panel') {
      if (!ui.open) lastFocus = document.activeElement;
      ui.open = 'panel';
      ui.linksInfo = collectLinks();
      hidePill();
    }
    ui.token++;
    els.settingsPanel.hidden = true;
    els.panel.hidden = false;
    els.backdrop.hidden = false;
    try { els.panel.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function showQr(opts) {
    ui.token++;
    const text = String(opts.text == null ? '' : opts.text);
    const source = opts.source || 'selection';
    ui.tab = source === 'page' ? 'page' : source === 'clipboard' ? 'clipboard' : (opts.fromList ? 'links' : null);
    renderTabs();
    const gen = generateQr(text);
    if (!gen.ok) {
      showErr(SOURCE_LABEL[source] || '内容', gen.title, gen.detail, text);
      return;
    }
    showView('qr');
    els.srcChip.textContent = SOURCE_LABEL[source] || '内容';
    els.srcChip.title = opts.label || '';
    els.btnBack.hidden = !opts.fromList;
    els.qrText.textContent = text;
    els.qrText.title = text;
    els.qrBox.innerHTML = buildSvg(gen.qr, qrDisplaySize(gen.n));
    els.qrMeta.textContent = 'v' + gen.version + ' · ' + gen.n + '×' + gen.n;
    const note = settings.ec === 'auto'
      ? (gen.ec === 'H' ? '纠错 H（自动）' : '纠错 ' + gen.ec + '（H 容量不足，自动降级）')
      : '纠错 ' + gen.ec + '（固定）';
    els.qrStatus.textContent = note + ' · ' + gen.bytes + ' 字节';
    els.btnCopy.disabled = false;
    els.btnCopyInline.disabled = false;
    els.btnPng.disabled = false;
    resetBtn(els.btnCopy, '复制内容');
    resetBtn(els.btnCopyInline, '复制');
    resetBtn(els.btnPng, '下载 PNG');
    ui.lastQr = gen;
    ui.lastText = text;
  }

  function showErr(chip, title, detail, content) {
    showView('err');
    els.errChip.textContent = chip || '';
    els.errBox.className = 'qs-errbox';
    els.errBox.textContent = '';
    const a = document.createElement('div');
    a.className = 'qs-errtitle';
    a.textContent = title;
    els.errBox.appendChild(a);
    if (detail) {
      const b = document.createElement('div');
      b.className = 'qs-errdetail';
      b.textContent = detail;
      els.errBox.appendChild(b);
    }
    els.errContentRow.hidden = !content;
    if (content) {
      resetBtn(els.btnCopyErr, '复制');
      els.errText.textContent = content;
      els.errText.title = content;
    }
    ui.lastQr = null;
    ui.lastText = content || '';
  }

  function showInfo(chip, title, detail) {
    showView('err');
    els.errChip.textContent = chip || '';
    els.errBox.className = 'qs-errbox qs-info';
    els.errBox.textContent = '';
    const a = document.createElement('div');
    a.className = 'qs-errtitle';
    a.textContent = title;
    els.errBox.appendChild(a);
    if (detail) {
      const b = document.createElement('div');
      b.className = 'qs-errdetail';
      b.textContent = detail;
      els.errBox.appendChild(b);
    }
    els.errContentRow.hidden = true;
    ui.lastQr = null;
  }

  function openCurrent() {
    ensureOpen();
    showQr({ text: location.href, source: 'page' });
  }

  function openLinksList() {
    ensureOpen();
    ui.token++;
    ui.tab = 'links';
    ui.linksInfo = collectLinks();
    ui.filter = '';
    els.linkFilter.value = '';
    renderTabs();
    showView('list');
    renderLinkList();
  }

  async function openFromClipboard() {
    ensureOpen();
    const token = ++ui.token;
    ui.tab = 'clipboard';
    renderTabs();
    showInfo('剪贴板', '正在读取剪贴板…', '');
    const text = await readClipboardText();
    if (token !== ui.token || ui.open !== 'panel') return;
    if (text === null) {
      showErr('剪贴板', '无法读取剪贴板', '当前页面不是 HTTPS，或浏览器没有授予剪贴板读取权限。可以直接复制内容后重试，或使用 Alt+Shift+Q。', '');
      return;
    }
    const t = text.trim();
    if (!t) {
      showErr('剪贴板', '剪贴板为空', '没有可生成二维码的内容。', '');
      return;
    }
    showQr({ text: t, source: 'clipboard' });
  }

  function closeAll() {
    if (!ui.open) return;
    ui.token++;
    ui.open = null;
    els.backdrop.hidden = true;
    els.panel.hidden = true;
    els.settingsPanel.hidden = true;
    els.qrBox.textContent = '';
    hidePill();
    const lf = lastFocus;
    lastFocus = null;
    if (lf && typeof lf.focus === 'function' && document.contains(lf)) {
      try { lf.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }
  }

  function syncSettingsUi() {
    els.setFab.checked = !!settings.showFab;
    els.setAlt.checked = !!settings.altClick;
    els.setPill.checked = !!settings.selectionPill;
    els.setKeys.checked = !!settings.hotkeys;
    els.setEc.value = settings.ec;
  }

  function openSettings() {
    if (!ui.open) lastFocus = document.activeElement;
    ui.open = 'settings';
    ui.token++;
    hidePill();
    syncSettingsUi();
    els.panel.hidden = true;
    els.settingsPanel.hidden = false;
    els.backdrop.hidden = false;
    try { els.settingsPanel.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function onSettingsChange() {
    settings.showFab = els.setFab.checked;
    settings.altClick = els.setAlt.checked;
    settings.selectionPill = els.setPill.checked;
    settings.hotkeys = els.setKeys.checked;
    settings.ec = EC_VALUES.indexOf(els.setEc.value) >= 0 ? els.setEc.value : 'auto';
    saveSettings();
    applySettings();
  }

  function applySettings() {
    if (!els.fab) return;
    els.fab.hidden = !settings.showFab;
    if (!settings.selectionPill) hidePill();
  }

  /* ============================================================
   * 悬浮按钮（可拖动、记忆位置、空闲淡出）
   * ============================================================ */
  function setFabPos(left, top, save) {
    if (left === null || left === undefined) {
      gmSet(K_POS, null);
      els.fab.style.left = '';
      els.fab.style.top = '';
      els.fab.style.right = '';
      els.fab.style.bottom = '';
      return;
    }
    const cl = clamp(left, 4, Math.max(4, window.innerWidth - 44));
    const ct = clamp(top, 4, Math.max(4, window.innerHeight - 44));
    els.fab.style.left = cl + 'px';
    els.fab.style.top = ct + 'px';
    els.fab.style.right = 'auto';
    els.fab.style.bottom = 'auto';
    if (save) gmSet(K_POS, { left: Math.round(cl), top: Math.round(ct) });
  }
  function applyFabPos() {
    const pos = gmGet(K_POS, null);
    if (pos && typeof pos.left === 'number' && typeof pos.top === 'number' && isFinite(pos.left) && isFinite(pos.top)) {
      setFabPos(pos.left, pos.top, false);
    } else {
      setFabPos(null);
    }
  }
  function clampFabPos() {
    if (!els.fab.style.left) return;
    const l = parseFloat(els.fab.style.left), t = parseFloat(els.fab.style.top);
    if (isFinite(l) && isFinite(t)) setFabPos(l, t, false);
  }

  let idleTimer = 0, moveTimer = 0;
  function resetIdle() {
    if (!els.fab) return;
    els.fab.classList.remove('qs-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (!ui.open && els.fab) els.fab.classList.add('qs-idle');
    }, 12000);
  }
  function onPointerMoveIdle() {
    if (moveTimer) return;
    moveTimer = setTimeout(function () { moveTimer = 0; resetIdle(); }, 500);
  }

  function bindFab() {
    const fab = els.fab;
    let drag = null;
    fab.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      const r = fab.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
      try { fab.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      e.preventDefault();
      e.stopPropagation();
    });
    fab.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      fab.classList.add('qs-dragging');
      setFabPos(drag.ox + dx, drag.oy + dy, false);
    });
    function finish() {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      fab.classList.remove('qs-dragging');
      if (moved) {
        fab._suppressClick = true;
        setTimeout(function () { fab._suppressClick = false; }, 80);
        const r = fab.getBoundingClientRect();
        gmSet(K_POS, { left: Math.round(r.left), top: Math.round(r.top) });
      }
    }
    fab.addEventListener('pointerup', finish);
    fab.addEventListener('pointercancel', finish);
    fab.addEventListener('click', function (e) {
      e.stopPropagation();
      if (fab._suppressClick) { e.preventDefault(); return; }
      openCurrent();
    });
  }

  /* ============================================================
   * 划选文字浮标
   * ============================================================ */
  let selTimer = 0;
  function scheduleSelectionCheck() {
    clearTimeout(selTimer);
    selTimer = setTimeout(checkSelection, 140);
  }
  function hidePill() {
    pillContent = null;
    if (els.selPill) els.selPill.hidden = true;
  }
  function checkSelection() {
    if (!settings.selectionPill || ui.open || (root && root.activeElement)) { hidePill(); return; }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { hidePill(); return; }
    let text = '';
    try { text = sel.toString(); } catch (e) { text = ''; }
    if (!text || !text.trim()) { hidePill(); return; }
    const range = sel.getRangeAt(0);
    const anc = range.commonAncestorContainer;
    const el = anc.nodeType === 1 ? anc : anc.parentElement;
    if (!el) { hidePill(); return; }
    if (isEditable(el)) { hidePill(); return; }

    let target = text.trim();
    let source = 'selection';
    let label = '';
    const a = el.closest ? el.closest('a[href]') : null;
    if (a && /^https?:\/\//i.test(a.href)) {
      target = a.href;
      source = 'link';
      label = ellipsis(text.trim(), 60);
    } else if (/^www\.[^\s]+$/i.test(target)) {
      target = 'https://' + target;
    }

    const rects = range.getClientRects();
    const rect = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) { hidePill(); return; }

    pillContent = { text: target, source: source, label: label };
    const pw = 68, ph = 28;
    let left = rect.right + 6;
    let top = rect.bottom + 8;
    if (left + pw > window.innerWidth - 8) left = window.innerWidth - pw - 8;
    if (left < 8) left = 8;
    if (top + ph > window.innerHeight - 8) top = Math.max(8, rect.top - ph - 8);
    els.selPill.style.left = left + 'px';
    els.selPill.style.top = top + 'px';
    els.selPill.hidden = false;
  }
  function bindPill() {
    els.selPill.addEventListener('mousedown', function (e) {
      e.preventDefault();
      e.stopPropagation();
    });
    els.selPill.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const c = pillContent;
      hidePill();
      if (!c) return;
      ensureOpen();
      showQr({ text: c.text, source: c.source, label: c.label, fromList: false });
    });
  }

  /* ============================================================
   * 全局事件：Alt+点击链接 / 快捷键 / 选区变化
   * ============================================================ */
  function inOurUi(e) {
    try {
      const path = (typeof e.composedPath === 'function' && e.composedPath()) || [];
      return path.indexOf(els.backdrop) >= 0 || path.indexOf(els.fab) >= 0 || path.indexOf(els.selPill) >= 0;
    } catch (err) { return false; }
  }

  function onDocClick(e) {
    if (!settings.altClick) return;
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (typeof e.button === 'number' && e.button !== 0) return;
    const t = e.target;
    if (!t || !t.closest) return;
    const a = t.closest('a[href]');
    if (!a) return;
    const url = a.href;
    if (!/^https?:\/\//i.test(url)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    hidePill();
    let label = '';
    try { label = String(a.innerText || a.getAttribute('aria-label') || a.title || '').replace(/\s+/g, ' ').trim(); } catch (err) { label = ''; }
    ensureOpen();
    showQr({ text: url, source: 'link', label: label, fromList: false });
  }

  function onKeyDown(e) {
    const inside = inOurUi(e);
    if (e.key === 'Escape' && ui.open) {
      e.preventDefault();
      e.stopPropagation();
      closeAll();
      return;
    }
    if (inside) {
      if (ui.open) e.stopPropagation();
      return;
    }
    if (!settings.hotkeys) return;
    if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyQ') return;
    if (isEditable(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    hidePill();
    if (e.shiftKey) {
      openFromClipboard();
    } else {
      openCurrent();
    }
  }

  /* ============================================================
   * 初始化与事件绑定
   * ============================================================ */
  function createUi() {
    if (document.querySelector('qrshare-root')) return false;
    host = document.createElement('qrshare-root');
    host.id = 'qrshare-root';
    host.style.cssText = 'position:fixed !important; left:0 !important; top:0 !important; width:0 !important; height:0 !important; pointer-events:none !important; z-index:2147483647 !important;';
    root = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS_TEXT);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      const st = document.createElement('style');
      st.textContent = CSS_TEXT;
      root.appendChild(st);
    }
    const tpl = document.createElement('template');
    tpl.innerHTML = TEMPLATE;
    root.appendChild(tpl.content);
    ['backdrop', 'panel', 'settingsPanel', 'tabs', 'linksCount', 'qrview', 'listview', 'errview',
     'srcChip', 'btnBack', 'qrMeta', 'qrBox', 'qrText', 'btnCopy', 'btnCopyInline', 'btnPng', 'qrStatus',
     'linkFilter', 'linkScroll', 'linkNote', 'errChip', 'errBox', 'errContentRow', 'errText', 'btnCopyErr',
     'fab', 'selPill', 'setFab', 'setAlt', 'setPill', 'setKeys', 'setEc', 'btnResetPos'
    ].forEach(function (id) { els[id] = root.getElementById(id); });
    document.documentElement.appendChild(host);
    return true;
  }

  function bindUi() {
    const closes = root.querySelectorAll('[data-close]');
    for (let i = 0; i < closes.length; i++) {
      closes[i].addEventListener('click', function (e) { e.stopPropagation(); closeAll(); });
    }
    els.backdrop.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target === els.backdrop) closeAll();
    });
    els.backdrop.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    els.backdrop.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });
    els.backdrop.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });

    els.tabs.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('.qs-tab') : null;
      if (!b) return;
      const tab = b.getAttribute('data-tab');
      if (tab === 'page') openCurrent();
      else if (tab === 'links') openLinksList();
      else if (tab === 'clipboard') openFromClipboard();
    });

    els.btnBack.addEventListener('click', function () { openLinksList(); });
    els.btnCopy.addEventListener('click', function () { if (ui.lastText) copyWithFeedback(els.btnCopy, ui.lastText); });
    els.btnCopyInline.addEventListener('click', function () { if (ui.lastText) copyWithFeedback(els.btnCopyInline, ui.lastText); });
    els.btnCopyErr.addEventListener('click', function () { if (ui.lastText) copyWithFeedback(els.btnCopyErr, ui.lastText); });
    els.btnPng.addEventListener('click', downloadPng);

    els.linkFilter.addEventListener('input', function () {
      ui.filter = els.linkFilter.value;
      renderLinkList();
    });
    els.linkScroll.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('.qs-link') : null;
      if (!b) return;
      const it = ui.linksInfo && ui.linksInfo.items[Number(b.dataset.idx)];
      if (!it) return;
      showQr({ text: it.href, source: 'link', label: it.label, fromList: true });
    });

    els.setFab.addEventListener('change', onSettingsChange);
    els.setAlt.addEventListener('change', onSettingsChange);
    els.setPill.addEventListener('change', onSettingsChange);
    els.setKeys.addEventListener('change', onSettingsChange);
    els.setEc.addEventListener('change', onSettingsChange);
    els.btnResetPos.addEventListener('click', function () {
      setFabPos(null);
      flashBtn(els.btnResetPos, '已重置');
    });

    bindFab();
    bindPill();
  }

  function bindDocument() {
    document.addEventListener('click', onDocClick, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('selectionchange', scheduleSelectionCheck);
    document.addEventListener('mouseup', scheduleSelectionCheck, true);
    window.addEventListener('scroll', hidePill, true);
    window.addEventListener('resize', function () { clampFabPos(); hidePill(); });
    document.addEventListener('pointermove', onPointerMoveIdle, { passive: true, capture: true });
  }

  function registerMenus() {
    if (typeof GM_registerMenuCommand !== 'function') return;
    GM_registerMenuCommand('设置…', function () {
      if (ui.open) closeAll();
      openSettings();
    });
    GM_registerMenuCommand('显示 / 隐藏悬浮按钮', function () {
      settings.showFab = !settings.showFab;
      saveSettings();
      applySettings();
    });
  }

  function init() {
    if (!createUi()) return;
    applyFabPos();
    applySettings();
    bindUi();
    bindDocument();
    registerMenus();
    resetIdle();
  }

  if (document.documentElement) init();
})();
