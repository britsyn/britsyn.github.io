(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=1e3,t=1001,n=1002,r=1003,i=1004,a=1005,o=1006,s=1007,c=1008,l=1009,u=1010,d=1011,f=1012,p=1013,m=1014,h=1015,g=1016,_=1017,v=1018,y=1020,b=35902,x=35899,S=1021,C=1022,w=1023,T=1026,E=1027,D=1028,O=1029,k=1030,A=1031,ee=1033,j=33776,M=33777,N=33778,te=33779,P=35840,ne=35841,re=35842,ie=35843,ae=36196,oe=37492,se=37496,ce=37488,le=37489,ue=37490,de=37491,fe=37808,pe=37809,me=37810,he=37811,ge=37812,_e=37813,ve=37814,ye=37815,be=37816,xe=37817,Se=37818,Ce=37819,we=37820,Te=37821,Ee=36492,et=36494,tt=36495,nt=36283,rt=36284,it=36285,at=36286,ot=2300,st=2301,F=2302,ct=2303,lt=2400,ut=2401,I=2402,dt=3200,ft=`srgb`,L=`srgb-linear`,pt=`linear`,mt=`srgb`,ht=7680,gt=35044,_t=35048,vt=2e3;function yt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function bt(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function xt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function St(){let e=xt(`canvas`);return e.style.display=`block`,e}var Ct={};function wt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Tt(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function R(...e){e=Tt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function z(...e){e=Tt(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Et(...e){let t=e.join(` `);t in Ct||(Ct[t]=!0,R(...e))}function en(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var tn={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},nn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},rn=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),an=1234567,on=Math.PI/180,sn=180/Math.PI;function cn(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(rn[e&255]+rn[e>>8&255]+rn[e>>16&255]+rn[e>>24&255]+`-`+rn[t&255]+rn[t>>8&255]+`-`+rn[t>>16&15|64]+rn[t>>24&255]+`-`+rn[n&63|128]+rn[n>>8&255]+`-`+rn[n>>16&255]+rn[n>>24&255]+rn[r&255]+rn[r>>8&255]+rn[r>>16&255]+rn[r>>24&255]).toLowerCase()}function ln(e,t,n){return Math.max(t,Math.min(n,e))}function un(e,t){return(e%t+t)%t}function dn(e,t,n){return(1-n)*e+n*t}function fn(e){return 2**Math.floor(Math.log2(e))}function pn(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function mn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=pn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function hn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=pn(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var gn={DEG2RAD:on,RAD2DEG:sn,generateUUID:cn,clamp:ln,euclideanModulo:un,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:dn,damp:function(e,t,n,r){return dn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(un(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(an=e);let t=an+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*on},radToDeg:function(e){return e*sn},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:fn,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:R(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:hn,denormalize:mn},B=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ln(this.x,e.x,t.x),this.y=ln(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ln(this.x,e,t),this.y=ln(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ln(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ln(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},_n=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:R(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ln(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ln(this.x,e.x,t.x),this.y=ln(this.y,e.y,t.y),this.z=ln(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ln(this.x,e,t),this.y=ln(this.y,e,t),this.z=ln(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ln(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return vn.copy(this).projectOnVector(e),this.sub(vn)}reflect(e){return this.sub(vn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ln(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},vn=new V,yn=new _n,H=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Et(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(bn.makeScale(e,t)),this}rotate(e){return Et(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(bn.makeRotation(-e)),this}translate(e,t){return Et(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(bn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},bn=new H,xn=new H().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sn=new H().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),Cn=function(){let e={enabled:!0,workingColorSpace:L,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=wn(e.r),e.g=wn(e.g),e.b=wn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Tn(e.r),e.g=Tn(e.g),e.b=Tn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?pt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[L]:{primaries:t,whitePoint:r,transfer:pt,toXYZ:xn,fromXYZ:Sn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:ft},outputColorSpaceConfig:{drawingBufferColorSpace:ft}},[ft]:{primaries:t,whitePoint:r,transfer:mt,toXYZ:xn,fromXYZ:Sn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:ft}}}),e}();function wn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Tn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var En,er=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{En===void 0&&(En=xt(`canvas`)),En.width=e.width,En.height=e.height;let t=En.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=En}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=xt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=wn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(wn(t[e]/255)*255):t[e]=wn(t[e]);return{data:t,width:e.width,height:e.height}}return R(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},tr=0,nr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:tr++}),this.uuid=cn(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(rr(r[t].image)):e.push(rr(r[t]))}else e=rr(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function rr(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?er.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(R(`Texture: Unable to serialize Texture.`),{})}var ir=0,ar=new V,or=class r extends nn{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,i=t,a=t,s=o,u=c,d=w,f=l,p=r.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ir++}),this.uuid=cn(),this.name=``,this.source=new nr(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=s,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new H,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ar).x}get height(){return this.source.getSize(ar).y}get depth(){return this.source.getSize(ar).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){R(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};or.DEFAULT_IMAGE=null,or.DEFAULT_MAPPING=300,or.DEFAULT_ANISOTROPY=1;var sr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=ln(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ln(this.x,e.x,t.x),this.y=ln(this.y,e.y,t.y),this.z=ln(this.z,e.z,t.z),this.w=ln(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ln(this.x,e,t),this.y=ln(this.y,e,t),this.z=ln(this.z,e,t),this.w=ln(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ln(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},cr=class extends nn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:o,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new sr(0,0,e,t),this.scissorTest=!1,this.viewport=new sr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new or({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:o,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new nr(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},lr=class extends cr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ur=class extends or{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},dr=class extends or{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},fr=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/pr.setFromMatrixColumn(e,0).length(),i=1/pr.setFromMatrixColumn(e,1).length(),a=1/pr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hr,e,gr)}lookAt(e,t,n){let r=this.elements;return yr.subVectors(e,t),yr.lengthSq()===0&&(yr.z=1),yr.normalize(),_r.crossVectors(n,yr),_r.lengthSq()===0&&(Math.abs(n.z)===1?yr.x+=1e-4:yr.z+=1e-4,yr.normalize(),_r.crossVectors(n,yr)),_r.normalize(),vr.crossVectors(yr,_r),r[0]=_r.x,r[4]=vr.x,r[8]=yr.x,r[1]=_r.y,r[5]=vr.y,r[9]=yr.y,r[2]=_r.z,r[6]=vr.z,r[10]=yr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],j=r[14],M=r[3],N=r[7],te=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*ee+c*te,i[12]=a*w+o*O+s*j+c*P,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*ee+f*te,i[13]=l*w+u*O+d*j+f*P,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*ee+g*te,i[14]=p*w+m*O+h*j+g*P,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*ee+b*te,i[15]=_*w+v*O+y*j+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=pr.set(r[0],r[1],r[2]).length(),o=pr.set(r[4],r[5],r[6]).length(),s=pr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),mr.copy(this);let c=1/a,l=1/o,u=1/s;return mr.elements[0]*=c,mr.elements[1]*=c,mr.elements[2]*=c,mr.elements[4]*=l,mr.elements[5]*=l,mr.elements[6]*=l,mr.elements[8]*=u,mr.elements[9]*=u,mr.elements[10]*=u,t.setFromRotationMatrix(mr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=vt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=vt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},pr=new V,mr=new fr,hr=new V(0,0,0),gr=new V(1,1,1),_r=new V,vr=new V,yr=new V,br=new fr,xr=new _n,Sr=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(ln(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-ln(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(ln(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-ln(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(ln(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-ln(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:R(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return br.makeRotationFromQuaternion(e),this.setFromRotationMatrix(br,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return xr.setFromEuler(this),this.setFromQuaternion(xr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Sr.DEFAULT_ORDER=`XYZ`;var Cr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},wr=0,Tr=new V,Er=new _n,ei=new fr,ti=new V,ni=new V,ri=new V,ii=new _n,ai=new V(1,0,0),oi=new V(0,1,0),si=new V(0,0,1),ci={type:`added`},li={type:`removed`},ui={type:`childadded`,child:null},di={type:`childremoved`,child:null},fi=!0,pi=!0,mi=class e extends nn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wr++}),this.uuid=cn(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new Sr,r=new _n,i=new V(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new fr},normalMatrix:{value:new H}}),this.matrix=new fr,this.matrixWorld=new fr,this.matrixAutoUpdate=fi,this.matrixWorldAutoUpdate=pi,this.matrixWorldNeedsUpdate=!1,this.layers=new Cr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Er.setFromAxisAngle(e,t),this.quaternion.multiply(Er),this}rotateOnWorldAxis(e,t){return Er.setFromAxisAngle(e,t),this.quaternion.premultiply(Er),this}rotateX(e){return this.rotateOnAxis(ai,e)}rotateY(e){return this.rotateOnAxis(oi,e)}rotateZ(e){return this.rotateOnAxis(si,e)}translateOnAxis(e,t){return Tr.copy(e).applyQuaternion(this.quaternion),this.position.add(Tr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ai,e)}translateY(e){return this.translateOnAxis(oi,e)}translateZ(e){return this.translateOnAxis(si,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ei.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ti.copy(e):ti.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ni.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ei.lookAt(ni,ti,this.up):ei.lookAt(ti,ni,this.up),this.quaternion.setFromRotationMatrix(ei),r&&(ei.extractRotation(r.matrixWorld),Er.setFromRotationMatrix(ei),this.quaternion.premultiply(Er.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(z(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ci),ui.child=e,this.dispatchEvent(ui),ui.child=null):z(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(li),di.child=e,this.dispatchEvent(di),di.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ei.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ei.multiply(e.parent.matrixWorld)),e.applyMatrix4(ei),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ci),ui.child=e,this.dispatchEvent(ui),ui.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ni,e,ri),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ni,ii,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Et(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),fi}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Et(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),fi=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Et(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),pi}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Et(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),pi=e}};mi.DEFAULT_UP=new V(0,1,0);var hi=class extends mi{constructor(){super(),this.isGroup=!0,this.type=`Group`}},gi={type:`move`},_i=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new hi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new hi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new hi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(gi)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new hi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},vi={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},yi={h:0,s:0,l:0},bi={h:0,s:0,l:0};function xi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var U=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ft){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Cn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Cn.workingColorSpace){return this.r=e,this.g=t,this.b=n,Cn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Cn.workingColorSpace){if(e=un(e,1),t=ln(t,0,1),n=ln(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=xi(i,r,e+1/3),this.g=xi(i,r,e),this.b=xi(i,r,e-1/3)}return Cn.colorSpaceToWorking(this,r),this}setStyle(e,t=ft){function n(t){t!==void 0&&parseFloat(t)<1&&R(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:R(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);R(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ft){let n=vi[e.toLowerCase()];return n===void 0?R(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=wn(e.r),this.g=wn(e.g),this.b=wn(e.b),this}copyLinearToSRGB(e){return this.r=Tn(e.r),this.g=Tn(e.g),this.b=Tn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ft){return Cn.workingToColorSpace(Si.copy(this),e),Math.round(ln(Si.r*255,0,255))*65536+Math.round(ln(Si.g*255,0,255))*256+Math.round(ln(Si.b*255,0,255))}getHexString(e=ft){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Cn.workingColorSpace){Cn.workingToColorSpace(Si.copy(this),t);let n=Si.r,r=Si.g,i=Si.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Cn.workingColorSpace){return Cn.workingToColorSpace(Si.copy(this),t),e.r=Si.r,e.g=Si.g,e.b=Si.b,e}getStyle(e=ft){Cn.workingToColorSpace(Si.copy(this),e);let t=Si.r,n=Si.g,r=Si.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(yi),this.setHSL(yi.h+e,yi.s+t,yi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(yi),e.getHSL(bi),yi.s===0&&(yi.h=bi.h),bi.s===0&&(bi.h=yi.h);let n=dn(yi.h,bi.h,t),r=dn(yi.s,bi.s,t),i=dn(yi.l,bi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Si=new U;U.NAMES=vi;var Ci=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new U(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},wi=class extends mi{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Sr,this.environmentIntensity=1,this.environmentRotation=new Sr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ti=new V,Ei=new V,ea=new V,ta=new V,na=new V,ra=new V,ia=new V,aa=new V,oa=new V,sa=new V,ca=new sr,la=new sr,ua=new sr,da=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ti.subVectors(e,t),r.cross(Ti);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ti.subVectors(r,t),Ei.subVectors(n,t),ea.subVectors(e,t);let a=Ti.dot(Ti),o=Ti.dot(Ei),s=Ti.dot(ea),c=Ei.dot(Ei),l=Ei.dot(ea),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ta)!==null&&ta.x>=0&&ta.y>=0&&ta.x+ta.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ta)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ta.x),s.addScaledVector(a,ta.y),s.addScaledVector(o,ta.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ca.setScalar(0),la.setScalar(0),ua.setScalar(0),ca.fromBufferAttribute(e,t),la.fromBufferAttribute(e,n),ua.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ca,i.x),a.addScaledVector(la,i.y),a.addScaledVector(ua,i.z),a}static isFrontFacing(e,t,n,r){return Ti.subVectors(n,t),Ei.subVectors(e,t),Ti.cross(Ei).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ti.subVectors(this.c,this.b),Ei.subVectors(this.a,this.b),Ti.cross(Ei).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;na.subVectors(r,n),ra.subVectors(i,n),aa.subVectors(e,n);let s=na.dot(aa),c=ra.dot(aa);if(s<=0&&c<=0)return t.copy(n);oa.subVectors(e,r);let l=na.dot(oa),u=ra.dot(oa);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(na,a);sa.subVectors(e,i);let f=na.dot(sa),p=ra.dot(sa);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ra,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ia.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ia,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(na,a).addScaledVector(ra,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},fa=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ma.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ma.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ma.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ma):ma.fromBufferAttribute(r,t),ma.applyMatrix4(e.matrixWorld),this.expandByPoint(ma);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ha.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ha.copy(e.boundingBox)),ha.applyMatrix4(e.matrixWorld),this.union(ha)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,ma),ma.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Sa),Ca.subVectors(this.max,Sa),ga.subVectors(e.a,Sa),_a.subVectors(e.b,Sa),va.subVectors(e.c,Sa),!eo(Ea,ga,_a,va,Ca)))return!1;ya.subVectors(_a,ga),ba.subVectors(va,_a),xa.subVectors(ga,va);let t=[0,-ya.z,ya.y,0,-ba.z,ba.y,0,-xa.z,xa.y,ya.z,0,-ya.x,ba.z,0,-ba.x,xa.z,0,-xa.x,-ya.y,ya.x,0,-ba.y,ba.x,0,-xa.y,xa.x,0];return eo(t,ga,_a,va,Ca)?(wa.crossVectors(ya,ba),t=[wa.x,wa.y,wa.z],eo(t,ga,_a,va,Ca)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ma).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ma).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(pa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),pa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),pa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),pa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),pa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),pa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),pa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),pa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(pa)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},pa=[new V,new V,new V,new V,new V,new V,new V,new V],ma=new V,ha=new fa,ga=new V,_a=new V,va=new V,ya=new V,ba=new V,xa=new V,Sa=new V,Ca=new V,wa=new V,Ta=new V,Ea=[1,0,0,0,1,0,0,0,1];function eo(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Ta.fromArray(e,a);let o=i.x*Math.abs(Ta.x)+i.y*Math.abs(Ta.y)+i.z*Math.abs(Ta.z),s=t.dot(Ta),c=n.dot(Ta),l=r.dot(Ta);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var to=new V,no=new B,ro=0,io=class extends nn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ro++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=gt,this.updateRanges=[],this.gpuType=h,this.version=0,this._normalizationScale=e===void 0?void 0:pn(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)no.fromBufferAttribute(this,t),no.applyMatrix3(e),this.setXY(t,no.x,no.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.applyMatrix3(e),this.setXYZ(t,to.x,to.y,to.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.applyMatrix4(e),this.setXYZ(t,to.x,to.y,to.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.applyNormalMatrix(e),this.setXYZ(t,to.x,to.y,to.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)to.fromBufferAttribute(this,t),to.transformDirection(e),this.setXYZ(t,to.x,to.y,to.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?mn(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?hn(e,this.array):Math.round(e*t)}},ao=class extends io{constructor(e,t,n){super(new Uint16Array(e),t,n)}},oo=class extends io{constructor(e,t,n){super(new Uint32Array(e),t,n)}},so=class extends io{constructor(e,t,n){super(new Float32Array(e),t,n)}},co=new fa,lo=new V,uo=new V,fo=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?co.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;lo.subVectors(e,this.center);let t=lo.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(lo,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(uo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(lo.copy(e.center).add(uo)),this.expandByPoint(lo.copy(e.center).sub(uo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},po=0,mo=new fr,ho=new mi,go=new V,_o=new fa,vo=new fa,yo=new V,bo=new V,xo=new V,So=class e extends nn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:po++}),this.uuid=cn(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(yt(e)?oo:ao)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new H().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return mo.makeRotationFromQuaternion(e),this.applyMatrix4(mo),this}rotateX(e){return mo.makeRotationX(e),this.applyMatrix4(mo),this}rotateY(e){return mo.makeRotationY(e),this.applyMatrix4(mo),this}rotateZ(e){return mo.makeRotationZ(e),this.applyMatrix4(mo),this}translate(e,t,n){return mo.makeTranslation(e,t,n),this.applyMatrix4(mo),this}scale(e,t,n){return mo.makeScale(e,t,n),this.applyMatrix4(mo),this}lookAt(e){return ho.lookAt(e),ho.updateMatrix(),this.applyMatrix4(ho.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(go).negate(),this.translate(go.x,go.y,go.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new so(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&R(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new fa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];_o.setFromBufferAttribute(n),this.morphTargetsRelative?(bo.addVectors(this.boundingBox.min,_o.min),xo.addVectors(this.boundingBox.max,_o.max),this.boundingBox.expandByPoint(bo),this.boundingBox.expandByPoint(xo)):(this.boundingBox.expandByPoint(_o.min),this.boundingBox.expandByPoint(_o.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&z(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new fo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)z(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(_o.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];vo.setFromBufferAttribute(n),this.morphTargetsRelative?(bo.addVectors(_o.min,vo.min),xo.addVectors(_o.max,vo.max),_o.expandByPoint(bo),_o.expandByPoint(xo)):(_o.expandByPoint(vo.min),_o.expandByPoint(vo.max))}_o.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)yo.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(yo));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)yo.fromBufferAttribute(a,t),o&&(go.fromBufferAttribute(e,t),yo.add(go)),r=Math.max(r,n.distanceToSquared(yo))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&z(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){z(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new io(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let l=new V,u=new V,d=new V,f=new B,p=new B,m=new B,h=new V,g=new V;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new V,b=new V,x=new V,S=new V;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new io(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)yo.fromBufferAttribute(e,t),yo.normalize(),e.setXYZ(t,yo.x,yo.y,yo.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new io(a,r,i)}if(this.index===null)return R(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Co=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=gt,this.updateRanges=[],this.version=0,this.uuid=cn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=wo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=wo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function wo(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=cn()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var To=new V,Eo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:pn(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)To.fromBufferAttribute(this,t),To.applyMatrix4(e),this.setXYZ(t,To.x,To.y,To.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)To.fromBufferAttribute(this,t),To.applyNormalMatrix(e),this.setXYZ(t,To.x,To.y,To.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)To.fromBufferAttribute(this,t),To.transformDirection(e),this.setXYZ(t,To.x,To.y,To.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){wt(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new io(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){wt(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?mn(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?hn(e,this.data.array):Math.round(e*t)}},es=new V,ts=new V,ns=new H,rs=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=es.subVectors(n,t).cross(ts.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(es),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||ns.getNormalMatrix(e),r=this.coplanarPoint(es).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},is=0,as=class extends nn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:is++}),this.uuid=cn(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new U(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ht,this.stencilZFail=ht,this.stencilZPass=ht,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){R(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?R(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new U().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new rs().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},os=class extends as{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new U(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ss,cs=new V,ls=new V,us=new V,ds=new B,fs=new B,ps=new fr,ms=new V,hs=new V,gs=new V,_s=new B,vs=new B,ys=new B,bs=class extends mi{constructor(e=new os){if(super(),this.isSprite=!0,this.type=`Sprite`,ss===void 0){ss=new So;let e=new Co(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ss.setIndex([0,1,2,0,2,3]),ss.setAttribute(`position`,new Eo(e,3,0,!1)),ss.setAttribute(`uv`,new Eo(e,2,3,!1))}this.geometry=ss,this.material=e,this.center=new B(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&z(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),ls.setFromMatrixScale(this.matrixWorld),ps.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),us.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ls.multiplyScalar(-us.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;xs(ms.set(-.5,-.5,0),us,a,ls,r,i),xs(hs.set(.5,-.5,0),us,a,ls,r,i),xs(gs.set(.5,.5,0),us,a,ls,r,i),_s.set(0,0),vs.set(1,0),ys.set(1,1);let o=e.ray.intersectTriangle(ms,hs,gs,!1,cs);if(o===null&&(xs(hs.set(-.5,.5,0),us,a,ls,r,i),vs.set(0,1),(o=e.ray.intersectTriangle(ms,gs,hs,!1,cs))===null))return;let s=e.ray.origin.distanceTo(cs);s<e.near||s>e.far||t.push({distance:s,point:cs.clone(),uv:da.getInterpolation(cs,ms,hs,gs,_s,vs,ys,new B),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function xs(e,t,n,r,i,a){ds.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?fs.copy(ds):(fs.x=a*ds.x-i*ds.y,fs.y=i*ds.x+a*ds.y),e.copy(t),e.x+=fs.x,e.y+=fs.y,e.applyMatrix4(ps)}var Ss=new V,Cs=new V,ws=new V,Ts=new V,Es=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Ss)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Ss.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Ss.copy(this.origin).addScaledVector(this.direction,t),Ss.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Cs.copy(e).add(t).multiplyScalar(.5),ws.copy(t).sub(e).normalize(),Ts.copy(this.origin).sub(Cs);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ws),o=Ts.dot(this.direction),s=-Ts.dot(ws),c=Ts.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Cs).addScaledVector(ws,d),f}intersectSphere(e,t){if(e.radius<0)return null;Ss.subVectors(e.center,this.origin);let n=Ss.dot(this.direction),r=Ss.dot(Ss)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Ss)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,j,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,j=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,j=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,j=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,j=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,j=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,j=g)),w===0)return null;let N=S/w,te=C/w,P=1/w,ne=T-N*D,re=E-te*D,ie=O-N*A,ae=k-te*A,oe=ee-N*M,se=j-te*M,ce=oe*ae-se*ie,le=ne*se-re*oe,ue=ie*re-ae*ne;if(r){if(ce<0||le<0||ue<0)return null}else if((ce<0||le<0||ue<0)&&(ce>0||le>0||ue>0))return null;let de=ce+le+ue;if(de===0)return null;let fe=P*(ce*D+le*A+ue*M);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ec=class extends as{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sr,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},tc=new fr,nc=new Es,rc=new fo,ic=new V,ac=new V,oc=new V,sc=new V,cc=new V,lc=new V,uc=new V,dc=new B,fc=new B,pc=new B,mc=new sr,hc=new sr,gc=new V,_c=new V,W=class extends mi{constructor(e=new So,t=new ec){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){hc.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(mc.fromBufferAttribute(a[e],t),o?hc.addScaledVector(mc,r):hc.addScaledVector(mc.sub(n),r))}n.add(hc)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),rc.copy(n.boundingSphere),rc.applyMatrix4(i),nc.copy(e.ray).recast(e.near),rc.containsPoint(nc.origin)===!1&&(nc.intersectSphere(rc,ic)===null||nc.origin.distanceToSquared(ic)>(e.far-e.near)**2)||(tc.copy(i).invert(),nc.copy(e.ray).applyMatrix4(tc),(n.boundingBox===null||nc.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,nc)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=yc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=yc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=yc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=yc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function vc(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;_c.copy(s),_c.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(_c);return c<n.near||c>n.far?null:{distance:c,point:_c.clone(),object:e}}function yc(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ac),e.getVertexAttribute(`position`,c,oc),e.getVertexAttribute(`position`,l,sc);let u=vc(e,t,n,r,ac,oc,sc,gc);if(u){let t=new V;da.getBarycoord(gc,ac,oc,sc,t),i&&(e.getVertexAttribute(`uv`,s,dc),e.getVertexAttribute(`uv`,c,fc),e.getVertexAttribute(`uv`,l,pc),u.uv=new B().addScaledVector(dc,t.x).addScaledVector(fc,t.y).addScaledVector(pc,t.z)),a&&(e.getVertexAttribute(`uv1`,s,dc),e.getVertexAttribute(`uv1`,c,fc),e.getVertexAttribute(`uv1`,l,pc),u.uv1=new B().addScaledVector(dc,t.x).addScaledVector(fc,t.y).addScaledVector(pc,t.z)),o&&(e.getVertexAttribute(`normal`,s,cc),e.getVertexAttribute(`normal`,c,lc),e.getVertexAttribute(`normal`,l,uc),u.normal=new V().addScaledVector(cc,t.x).addScaledVector(lc,t.y).addScaledVector(uc,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new V,materialIndex:0};da.getNormal(ac,oc,sc,n.normal),u.face=n,u.barycoord=t}return u}var bc=class extends or{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},xc=class extends io{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Sc=new fr,Cc=new fr,wc=[],Tc=new fa,Ec=new fr,el=new W,tl=new fo,nl=class extends W{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new xc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ec)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new fa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sc),Tc.copy(e.boundingBox).applyMatrix4(Sc),this.boundingBox.union(Tc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new fo),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Sc),tl.copy(e.boundingSphere).applyMatrix4(Sc),this.boundingSphere.union(tl)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(el.geometry=this.geometry,el.material=this.material,el.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tl.copy(this.boundingSphere),tl.applyMatrix4(n),e.ray.intersectsSphere(tl)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Sc),Cc.multiplyMatrices(n,Sc),el.matrixWorld=Cc,el.raycast(e,wc);for(let e=0,n=wc.length;e<n;e++){let n=wc[e];n.instanceId=i,n.object=this,t.push(n)}wc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new xc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new bc(new Float32Array(r*this.count),r,this.count,D,h));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},rl=new fo,il=new B(.5,.5),al=new V,ol=class{constructor(e=new rs,t=new rs,n=new rs,r=new rs,i=new rs,a=new rs){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=vt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),rl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),rl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(rl)}intersectsSprite(e){return rl.center.set(0,0,0),rl.radius=.7071067811865476+il.distanceTo(e.center),rl.applyMatrix4(e.matrixWorld),this.intersectsSphere(rl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(al.x=r.normal.x>0?e.max.x:e.min.x,al.y=r.normal.y>0?e.max.y:e.min.y,al.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(al)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},sl=new fr,cl=class e{constructor(){this.coordinateSystem=vt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];sl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new ol),n[e].setFromProjectionMatrix(sl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new ol),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ll=class extends or{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ul=class extends or{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},dl=class extends or{constructor(e,t,n=m,i,a,o,s=r,c=r,l,u=T,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},i,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new nr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},fl=class extends dl{constructor(e,t=m,n=301,i,a,o=r,s=r,c,l=T){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,i,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},pl=class extends or{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ml=class e extends So{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new so(c,3)),this.setAttribute(`normal`,new so(l,3)),this.setAttribute(`uv`,new so(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},hl=class e extends So{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new V,l=new B;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new so(a,3)),this.setAttribute(`normal`,new so(o,3)),this.setAttribute(`uv`,new so(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},gl=class e extends So{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new so(u,3)),this.setAttribute(`normal`,new so(d,3)),this.setAttribute(`uv`,new so(f,2));function _(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},_l=class e extends gl{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},vl=class e extends So{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new so(i,3)),this.setAttribute(`normal`,new so(i.slice(),3)),this.setAttribute(`uv`,new so(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},yl=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){R(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new B:new V);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new fr;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(ln(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(ln(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},bl=class extends yl{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},xl=class extends bl{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Sl(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Cl=new V,wl=new V,Tl=new Sl,El=new Sl,eu=new Sl,tu=class extends yl{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(wl.subVectors(r[0],r[1]).add(r[0]),c=wl);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Cl.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Cl),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Tl.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),El.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),eu.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Tl.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),El.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),eu.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Tl.calc(s),El.calc(s),eu.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function nu(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function ru(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function iu(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var au=class extends yl{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(iu(e,r.x,i.x,a.x,o.x),iu(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ou=class extends yl{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(iu(e,r.x,i.x,a.x,o.x),iu(e,r.y,i.y,a.y,o.y),iu(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},su=class extends yl{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cu=class extends yl{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},lu=class extends yl{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ru(e,r.x,i.x,a.x),ru(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},uu=class extends yl{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ru(e,r.x,i.x,a.x),ru(e,r.y,i.y,a.y),ru(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},du=class extends yl{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(nu(o,s.x,c.x,l.x,u.x),nu(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}},fu=Object.freeze({__proto__:null,ArcCurve:xl,CatmullRomCurve3:tu,CubicBezierCurve:au,CubicBezierCurve3:ou,EllipseCurve:bl,LineCurve:su,LineCurve3:cu,QuadraticBezierCurve:lu,QuadraticBezierCurve3:uu,SplineCurve:du}),pu=class extends yl{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new fu[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new fu[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},mu=class extends pu{constructor(e){super(),this.type=`Path`,this.currentPoint=new B,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new su(this.currentPoint.clone(),new B(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new lu(this.currentPoint.clone(),new B(e,t),new B(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new au(this.currentPoint.clone(),new B(e,t),new B(n,r),new B(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new du([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new bl(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},hu=class extends mu{constructor(e){super(e),this.uuid=cn(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new mu().fromJSON(n))}return this}};function gu(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=_u(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=wu(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return yu(a,o,n,s,c,l,0),o}function _u(e,t,n,r,i){let a;if(i===xd(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=vd(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=vd(i/r|0,e[i],e[i+1],a);return a&&ud(a,a.next)&&(yd(a),a=a.next),a}function vu(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(ud(n,n.next)||ld(n.prev,n,n.next)===0)){if(yd(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function yu(e,t,n,r,i,a,o){if(!e)return;!o&&a&&nd(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?xu(e,r,i,a):bu(e))t.push(c.i,e.i,l.i),yd(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=Su(vu(e),t),yu(e,t,n,r,i,a,2)):o===2&&Cu(e,t,n,r,i,a):yu(vu(e),t,n,r,i,a,1);break}}}function bu(e){let t=e.prev,n=e,r=e.next;if(ld(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&sd(i,s,a,c,o,l,m.x,m.y)&&ld(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function xu(e,t,n,r){let i=e.prev,a=e,o=e.next;if(ld(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=id(p,m,t,n,r),v=id(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&sd(s,u,c,d,l,f,y.x,y.y)&&ld(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&sd(s,u,c,d,l,f,b.x,b.y)&&ld(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&sd(s,u,c,d,l,f,y.x,y.y)&&ld(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&sd(s,u,c,d,l,f,b.x,b.y)&&ld(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Su(e,t){let n=e;do{let r=n.prev,i=n.next.next;!ud(r,i)&&dd(r,n,n.next,i)&&hd(r,i)&&hd(i,r)&&(t.push(r.i,n.i,i.i),yd(n),yd(n.next),n=e=i),n=n.next}while(n!==e);return vu(n)}function Cu(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&cd(o,e)){let s=_d(o,e);o=vu(o,o.next),s=vu(s,s.next),yu(o,t,n,r,i,a,0),yu(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function wu(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=_u(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ad(o))}i.sort(Tu);for(let e=0;e<i.length;e++)n=Eu(i[e],n);return n}function Tu(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function Eu(e,t){let n=ed(e,t);if(!n)return t;let r=_d(n,e);return vu(r,r.next),vu(n,n.next)}function ed(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(ud(e,n))return n;do{if(ud(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&od(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);hd(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&td(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function td(e,t){return ld(e.prev,e,t.prev)<0&&ld(t.next,e,e.next)<0}function nd(e,t,n,r){let i=e;do i.z===0&&(i.z=id(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,rd(i)}function rd(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function id(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function ad(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function od(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function sd(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&od(e,t,n,r,i,a,o,s)}function cd(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!md(e,t)&&(hd(e,t)&&hd(t,e)&&gd(e,t)&&(ld(e.prev,e,t.prev)||ld(e,t.prev,t))||ud(e,t)&&ld(e.prev,e,e.next)>0&&ld(t.prev,t,t.next)>0)}function ld(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ud(e,t){return e.x===t.x&&e.y===t.y}function dd(e,t,n,r){let i=pd(ld(e,t,n)),a=pd(ld(e,t,r)),o=pd(ld(n,r,e)),s=pd(ld(n,r,t));return!!(i!==a&&o!==s||i===0&&fd(e,n,t)||a===0&&fd(e,r,t)||o===0&&fd(n,e,r)||s===0&&fd(n,t,r))}function fd(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function pd(e){return e>0?1:e<0?-1:0}function md(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&dd(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function hd(e,t){return ld(e.prev,e,e.next)<0?ld(e,t,e.next)>=0&&ld(e,e.prev,t)>=0:ld(e,t,e.prev)<0||ld(e,e.next,t)<0}function gd(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function _d(e,t){let n=bd(e.i,e.x,e.y),r=bd(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function vd(e,t,n,r){let i=bd(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function yd(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function bd(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function xd(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Sd=class{static triangulate(e,t,n=2){return gu(e,t,n)}},Cd=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];wd(e),Td(n,e);let a=e.length;t.forEach(wd);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Td(n,t[e]);let o=Sd.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function wd(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Td(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Ed=class e extends So{constructor(e=new hu([new B(.5,.5),new B(-.5,.5),new B(-.5,-.5),new B(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new so(r,3)),this.setAttribute(`uv`,new so(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ef:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new V,b=new V,x=new V}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;Cd.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];Cd.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||z(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new B(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new B(r/a,i/a)}let ee=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),ee[e]=A(D[e],D[n],D[r]);let j=[],M,N=ee.concat();for(let e=0,t=E;e<t;e++){let t=w[e];M=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),M[e]=A(t[e],t[r],t[i]);j.push(M),N=N.concat(M)}let te;if(p===0)te=Cd.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],ee[t],a);ie(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];M=j[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],M[e],a);ie(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=Cd.triangulateShape(e,t)}let P=te.length,ne=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],N[e],ne):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ie(x.x,x.y,x.z)):ie(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],N[t],ne):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ie(x.x,x.y,x.z)):ie(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],ee[e],r);ie(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];M=j[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],M[e],r);_?ie(i.x,i.y+g[s-1].y,g[s-1].x+n):ie(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<P;e++){let n=te[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<P;e++){let n=te[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<P;e++){let t=te[e];ae(t[2],t[1],t[0])}for(let e=0;e<P;e++){let t=te[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;re(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];re(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function re(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ie(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return tf(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new fu[i.type]().fromJSON(i)),new e(r,t.options)}},ef={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new B(a,o),new B(s,c),new B(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new B(o,1-c),new B(l,1-d),new B(f,1-m),new B(h,1-_)]:[new B(s,1-c),new B(u,1-d),new B(p,1-m),new B(g,1-_)]}};function tf(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var nf=class e extends vl{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},rf=class e extends So{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=ln(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new so(a,3)),this.setAttribute(`uv`,new so(o,2)),this.setAttribute(`normal`,new so(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},af=class e extends So{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new so(p,3)),this.setAttribute(`normal`,new so(m,3)),this.setAttribute(`uv`,new so(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},of=class e extends So{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new V,p=new B;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new so(s,3)),this.setAttribute(`normal`,new so(c,3)),this.setAttribute(`uv`,new so(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},sf=class e extends So{constructor(e=new hu([new B(0,.5),new B(-.5,-.5),new B(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new so(r,3)),this.setAttribute(`normal`,new so(i,3)),this.setAttribute(`uv`,new so(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;Cd.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];Cd.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=Cd.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return cf(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function cf(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var lf=class e extends So{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new so(p,3)),this.setAttribute(`normal`,new so(m,3)),this.setAttribute(`uv`,new so(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},uf=class e extends So{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new so(c,3)),this.setAttribute(`normal`,new so(l,3)),this.setAttribute(`uv`,new so(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},df=class e extends So{constructor(e=new uu(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new V,s=new V,c=new B,l=new V,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new so(u,3)),this.setAttribute(`normal`,new so(d,3)),this.setAttribute(`uv`,new so(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new fu[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function ff(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(mf(i))i.isRenderTargetTexture?(R(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(mf(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function pf(e){let t={};for(let n=0;n<e.length;n++){let r=ff(e[n]);for(let e in r)t[e]=r[e]}return t}function mf(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function hf(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function gf(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Cn.workingColorSpace}var _f={clone:ff,merge:pf},vf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,bf=class extends as{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vf,this.fragmentShader=yf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ff(e.uniforms),this.uniformsGroups=hf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new U().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new sr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new fr().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},xf=class extends bf{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Sf=class extends as{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new U(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Cf=class extends as{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new U(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new U(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Sr,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},wf=class extends as{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=dt,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Tf=class extends as{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ef(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ep(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var tp=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},np=class extends tp{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:lt,endingEnd:lt}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ut:i=e,o=2*t-n;break;case I:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ut:a=e,s=2*n-t;break;case I:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},rp=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ip=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ap=class extends tp{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=cp(n,t,g,y,r);i[p]=op(x,o,_,b,m)}return i}};function op(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function sp(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function cp(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=op(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=sp(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var lp=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Ef(t,this.TimeBufferType),this.values=Ef(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ef(e.times,Array),values:Ef(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ep(e.settings)&&(n.settings={inTangents:Ef(e.settings.inTangents,Array),outTangents:Ef(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ip(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new rp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new np(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ap(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ot:t=this.InterpolantFactoryMethodDiscrete;break;case st:t=this.InterpolantFactoryMethodLinear;break;case F:t=this.InterpolantFactoryMethodSmooth;break;case ct:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return R(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ot;case this.InterpolantFactoryMethodLinear:return st;case this.InterpolantFactoryMethodSmooth:return F;case this.InterpolantFactoryMethodBezier:return ct}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ep(this.settings)&&(up(this.settings.inTangents,e),up(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ep(this.settings)&&(dp(this.settings.inTangents,e),dp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(z(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(z(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){z(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){z(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&bt(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){z(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===F,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ep(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function up(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function dp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}lp.prototype.ValueTypeName=``,lp.prototype.TimeBufferType=Float32Array,lp.prototype.ValueBufferType=Float32Array,lp.prototype.DefaultInterpolation=st;var fp=class extends lp{constructor(e,t,n){super(e,t,n)}};fp.prototype.ValueTypeName=`bool`,fp.prototype.ValueBufferType=Array,fp.prototype.DefaultInterpolation=ot,fp.prototype.InterpolantFactoryMethodLinear=void 0,fp.prototype.InterpolantFactoryMethodSmooth=void 0;var pp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}};pp.prototype.ValueTypeName=`color`;var mp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}};mp.prototype.ValueTypeName=`number`;var hp=class extends tp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)_n.slerpFlat(i,0,a,c-o,a,c,s);return i}},gp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new hp(this.times,this.values,this.getValueSize(),e)}};gp.prototype.ValueTypeName=`quaternion`,gp.prototype.InterpolantFactoryMethodSmooth=void 0;var _p=class extends lp{constructor(e,t,n){super(e,t,n)}};_p.prototype.ValueTypeName=`string`,_p.prototype.ValueBufferType=Array,_p.prototype.DefaultInterpolation=ot,_p.prototype.InterpolantFactoryMethodLinear=void 0,_p.prototype.InterpolantFactoryMethodSmooth=void 0;var vp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}};vp.prototype.ValueTypeName=`vector`;var yp=class extends mi{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new U(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},bp=class extends yp{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(mi.DEFAULT_UP),this.updateMatrix(),this.groundColor=new U(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},xp=new fr,Sp=new V,Cp=new V,wp=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=l,this.map=null,this.mapPass=null,this.matrix=new fr,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ol,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new sr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Sp.setFromMatrixPosition(e.matrixWorld),t.position.copy(Sp),Cp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Cp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){xp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(xp,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(xp)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Tp=new V,Ep=new _n,em=new V,tm=class extends mi{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new fr,this.projectionMatrix=new fr,this.projectionMatrixInverse=new fr,this.coordinateSystem=vt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Tp,Ep,em),em.x===1&&em.y===1&&em.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tp,Ep,em.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Tp,Ep,em),em.x===1&&em.y===1&&em.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Tp,Ep,em.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},nm=new V,rm=new B,im=new B,am=class extends tm{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=sn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(on*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return sn*2*Math.atan(Math.tan(on*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){nm.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(nm.x,nm.y).multiplyScalar(-e/nm.z),nm.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(nm.x,nm.y).multiplyScalar(-e/nm.z)}getViewSize(e,t){return this.getViewBounds(e,rm,im),t.subVectors(im,rm)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(on*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},om=class extends tm{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},sm=class extends wp{constructor(){super(new om(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},cm=class extends yp{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(mi.DEFAULT_UP),this.updateMatrix(),this.target=new mi,this.shadow=new sm}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},lm=class extends yp{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},um=-90,dm=1,fm=class extends mi{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new am(um,dm,e,t);r.layers=this.layers,this.add(r);let i=new am(um,dm,e,t);i.layers=this.layers,this.add(i);let a=new am(um,dm,e,t);a.layers=this.layers,this.add(a);let o=new am(um,dm,e,t);o.layers=this.layers,this.add(o);let s=new am(um,dm,e,t);s.layers=this.layers,this.add(s);let c=new am(um,dm,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},pm=class extends am{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},mm=RegExp(`[\\[\\]\\.:\\/]`,`g`),hm=`[^\\[\\]\\.:\\/]`,gm=`((?:WC+[\\/:])*)`.replace(`WC`,hm),_m=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,hm),vm=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,hm),ym=RegExp(`^`+gm+`([^\\[\\]:\\/]+)?`+_m+vm+`$`),bm=[`material`,`materials`,`bones`,`map`],xm=[`__proto__`,`constructor`,`prototype`],Sm=class{constructor(e,t,n){let r=n||Cm.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Cm=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(mm,``)}static parseTrackName(e){let t=ym.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);bm.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){R(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(xm.includes(r)||xm.includes(n.objectIndex)||xm.includes(i)||xm.includes(a)){z(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){z(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){z(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){z(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){z(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){z(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){z(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){z(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){z(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){z(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Cm.Composite=Sm,Cm.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Cm.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Cm.prototype.GetterByBindingType=[Cm.prototype._getValue_direct,Cm.prototype._getValue_array,Cm.prototype._getValue_arrayElement,Cm.prototype._getValue_toArray],Cm.prototype.SetterByBindingTypeAndVersioning=[[Cm.prototype._setValue_direct,Cm.prototype._setValue_direct_setNeedsUpdate,Cm.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Cm.prototype._setValue_array,Cm.prototype._setValue_array_setNeedsUpdate,Cm.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Cm.prototype._setValue_arrayElement,Cm.prototype._setValue_arrayElement_setNeedsUpdate,Cm.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Cm.prototype._setValue_fromArray,Cm.prototype._setValue_fromArray_setNeedsUpdate,Cm.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function wm(e,t,n,r){let i=Tm(r);switch(n){case S:return e*t;case D:case O:return e*t/i.components*i.byteLength;case k:case A:return e*t*2/i.components*i.byteLength;case C:return e*t*3/i.components*i.byteLength;case w:case ee:return e*t*4/i.components*i.byteLength;case j:case M:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case N:case te:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ne:case ie:return Math.max(e,16)*Math.max(t,8)/4;case P:case re:return Math.max(e,8)*Math.max(t,8)/2;case ae:case oe:case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case se:case ue:case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case pe:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ge:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case we:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Te:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ee:case et:case tt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case it:case at:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Tm(e){switch(e){case l:case u:return{byteLength:1,components:1};case f:case d:case g:return{byteLength:2,components:1};case _:case v:return{byteLength:2,components:4};case m:case p:case h:return{byteLength:4,components:1};case b:case x:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?R(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function Em(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function eh(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var th={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},nh=class extends lr{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ll(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ml(5,5,5),i=new bf({name:`CubemapFromEquirect`,uniforms:ff(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new W(r,i),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=o),new fm(1,10,this).update(e,a),t.minFilter=s,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},rh=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new fm(1,10,null),this._boxMesh=new W(new ml(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=sh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=oh(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=oh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ih(e,t,n){return new nh(e,{minFilter:c,generateMipmaps:t,type:g,colorSpace:L,depthBuffer:n})}function ah(e,t,n){return new bf({name:e,uniforms:t,vertexShader:th.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function oh(e){return ah(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function sh(e){return ah(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ch=256,lh=256,uh=512,dh=class{constructor(e){this._cubeMapGenerator=new rh(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(fn(6/i),16),ch),s=Math.min(2*a,lh),c=2/s,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=ih(a,!1,!1),n.texture.minFilter=o);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=fh());let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/s),f.sourceSize.value=s,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(fn(n),lh),uh);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ih(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function fh(){return ah(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var G={common:{diffuse:{value:new U(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new H}},envmap:{envMap:{value:null},envMapRotation:{value:new H},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new H}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new H}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new H},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new H},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new H},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new H}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new H}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new H}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new U(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new U(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0},uvTransform:{value:new H}},sprite:{diffuse:{value:new U(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new H},alphaMap:{value:null},alphaMapTransform:{value:new H},alphaTest:{value:0}}},ph={basic:{uniforms:pf([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.fog]),vertexShader:th.meshbasic_vert,fragmentShader:th.meshbasic_frag},lambert:{uniforms:pf([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},envMapIntensity:{value:1}}]),vertexShader:th.meshlambert_vert,fragmentShader:th.meshlambert_frag},phong:{uniforms:pf([G.common,G.specularmap,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.fog,G.lights,{emissive:{value:new U(0)},specular:{value:new U(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:th.meshphong_vert,fragmentShader:th.meshphong_frag},standard:{uniforms:pf([G.common,G.envmap,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.roughnessmap,G.metalnessmap,G.fog,G.lights,{emissive:{value:new U(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:th.meshphysical_vert,fragmentShader:th.meshphysical_frag},toon:{uniforms:pf([G.common,G.aomap,G.lightmap,G.emissivemap,G.bumpmap,G.normalmap,G.displacementmap,G.gradientmap,G.fog,G.lights,{emissive:{value:new U(0)}}]),vertexShader:th.meshtoon_vert,fragmentShader:th.meshtoon_frag},matcap:{uniforms:pf([G.common,G.bumpmap,G.normalmap,G.displacementmap,G.fog,{matcap:{value:null}}]),vertexShader:th.meshmatcap_vert,fragmentShader:th.meshmatcap_frag},points:{uniforms:pf([G.points,G.fog]),vertexShader:th.points_vert,fragmentShader:th.points_frag},dashed:{uniforms:pf([G.common,G.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:th.linedashed_vert,fragmentShader:th.linedashed_frag},depth:{uniforms:pf([G.common,G.displacementmap]),vertexShader:th.depth_vert,fragmentShader:th.depth_frag},normal:{uniforms:pf([G.common,G.bumpmap,G.normalmap,G.displacementmap,{opacity:{value:1}}]),vertexShader:th.meshnormal_vert,fragmentShader:th.meshnormal_frag},sprite:{uniforms:pf([G.sprite,G.fog]),vertexShader:th.sprite_vert,fragmentShader:th.sprite_frag},background:{uniforms:{uvTransform:{value:new H},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:th.background_vert,fragmentShader:th.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new H}},vertexShader:th.backgroundCube_vert,fragmentShader:th.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:th.cube_vert,fragmentShader:th.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:th.equirect_vert,fragmentShader:th.equirect_frag},distance:{uniforms:pf([G.common,G.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:th.distance_vert,fragmentShader:th.distance_frag},shadow:{uniforms:pf([G.lights,G.fog,{color:{value:new U(0)},opacity:{value:1}}]),vertexShader:th.shadow_vert,fragmentShader:th.shadow_frag}};ph.physical={uniforms:pf([ph.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new H},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new H},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new H},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new H},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new H},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new H},sheen:{value:0},sheenColor:{value:new U(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new H},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new H},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new H},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new H},attenuationDistance:{value:0},attenuationColor:{value:new U(0)},specularColor:{value:new U(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new H},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new H},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new H}}]),vertexShader:th.meshphysical_vert,fragmentShader:th.meshphysical_frag};var mh={r:0,b:0,g:0},hh=new fr,gh=new H;gh.set(-1,0,0,0,1,0,0,0,1);function _h(e,t,n,r,i,a){let o=new U(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new dh(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function _(t,r){t.getRGB(mh,gf(e)),n.buffers.color.setClear(mh.r,mh.g,mh.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,_(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,_(o,s)},render:function(t){let r=!1,i=h(t);i===null?_(o,s):i&&i.isColor&&(_(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new W(new ml(1,1,1),new bf({name:`BackgroundCubeMaterial`,uniforms:ff(ph.backgroundCube.uniforms),vertexShader:ph.backgroundCube.vertexShader,fragmentShader:ph.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(hh.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(gh),l.material.toneMapped=Cn.getTransfer(i.colorSpace)!==mt,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new W(new af(2,2),new bf({name:`BackgroundMaterial`,uniforms:ff(ph.background.uniforms),vertexShader:ph.background.vertexShader,fragmentShader:ph.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Cn.getTransfer(i.colorSpace)!==mt,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function vh(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function yh(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function bh(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(R(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&R(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&R(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function xh(e){let t=this,n=null,r=0,i=!1,a=!1,o=new rs,s=new H,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Sh=256,Ch=3,wh=20,Th=256,Eh=16,eg=3,tg=new V,ng=new U,rg=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new rh(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=tg}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(ng));let h=new fm(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Sh,fn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Sh:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ih(e,!1,!1),n=Math.log2(e)-Ch;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ih(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=ig(),this._integrationMaterial=ag());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Eh);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-eg)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Th*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=og());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function ig(){return ah(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Th}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ag(){return ah(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Eh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function og(){return ah(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${wh}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function sg(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new nh(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new rg(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new rg(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function cg(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Et(`WebGLRenderer: `+e+` extension not supported.`),t}}}function lg(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?oo:ao)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function ug(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function dg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:z(`WebGLInfo: Unknown draw mode:`,r)}}}}function fg(e,t,n){let r=new WeakMap,i=new sr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let g=new Float32Array(p*m*4*u),_=new ur(g,p,m,u);_.type=h,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new B(p,m)},r.set(o,d);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function pg(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var mg={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function hg(e,t,n,r,i,a){let o=new lr(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new So;u.setAttribute(`position`,new so([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new so([0,2,0,0,2,0],2));let d=new xf({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new W(u,d),p=new om(-1,1,1,-1,0,1),m=null,h=null,_=!1,v,b=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new lr(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}),c=new lr(t,n,{type:g,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new dl(t,n),a===!0&&(l.format=E,l.type=y)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(_||e.toneMapping===0&&x.length===0)return!1;if(b=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,_=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Cn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=mg[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(b),e.render(f,p),b=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var gg=new or,_g=new dl(1,1),vg=new fl(1),yg=new ur,bg=new dr,xg=new ll,Sg=[],Cg=[],wg=new Float32Array(16),Tg=new Float32Array(9),Eg=new Float32Array(4);function e_(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Sg[i];if(a===void 0&&(a=new Float32Array(i),Sg[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function t_(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function n_(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function r_(e,t){let n=Cg[t];n===void 0&&(n=new Int32Array(t),Cg[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function i_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function a_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(t_(n,t))return;e.uniform2fv(this.addr,t),n_(n,t)}}function o_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(t_(n,t))return;e.uniform3fv(this.addr,t),n_(n,t)}}function s_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(t_(n,t))return;e.uniform4fv(this.addr,t),n_(n,t)}}function c_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(t_(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),n_(n,t)}else{if(t_(n,r))return;Eg.set(r),e.uniformMatrix2fv(this.addr,!1,Eg),n_(n,r)}}function l_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(t_(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),n_(n,t)}else{if(t_(n,r))return;Tg.set(r),e.uniformMatrix3fv(this.addr,!1,Tg),n_(n,r)}}function u_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(t_(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),n_(n,t)}else{if(t_(n,r))return;wg.set(r),e.uniformMatrix4fv(this.addr,!1,wg),n_(n,r)}}function d_(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function f_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(t_(n,t))return;e.uniform2iv(this.addr,t),n_(n,t)}}function p_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(t_(n,t))return;e.uniform3iv(this.addr,t),n_(n,t)}}function m_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(t_(n,t))return;e.uniform4iv(this.addr,t),n_(n,t)}}function h_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function g_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(t_(n,t))return;e.uniform2uiv(this.addr,t),n_(n,t)}}function __(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(t_(n,t))return;e.uniform3uiv(this.addr,t),n_(n,t)}}function v_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(t_(n,t))return;e.uniform4uiv(this.addr,t),n_(n,t)}}function y_(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function b_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?y_(_g):gg,n.setTexture2D(t||a,i)}function x_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||bg,i)}function S_(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?y_(vg):xg,n.setTextureCube(t||a,i)}function C_(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||yg,i)}function w_(e){switch(e){case 5126:return i_;case 35664:return a_;case 35665:return o_;case 35666:return s_;case 35674:return c_;case 35675:return l_;case 35676:return u_;case 5124:case 35670:return d_;case 35667:case 35671:return f_;case 35668:case 35672:return p_;case 35669:case 35673:return m_;case 5125:return h_;case 36294:return g_;case 36295:return __;case 36296:return v_;case 35678:case 36198:case 36298:case 36306:case 35682:return b_;case 35679:case 36299:case 36307:return x_;case 35680:case 36300:case 36308:case 36293:return S_;case 36289:case 36303:case 36311:case 36292:return C_}}function T_(e,t){e.uniform1fv(this.addr,t)}function E_(e,t){let n=e_(t,this.size,2);e.uniform2fv(this.addr,n)}function e1(e,t){let n=e_(t,this.size,3);e.uniform3fv(this.addr,n)}function t1(e,t){let n=e_(t,this.size,4);e.uniform4fv(this.addr,n)}function n1(e,t){let n=e_(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function r1(e,t){let n=e_(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function i1(e,t){let n=e_(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function a1(e,t){e.uniform1iv(this.addr,t)}function o1(e,t){e.uniform2iv(this.addr,t)}function s1(e,t){e.uniform3iv(this.addr,t)}function c1(e,t){e.uniform4iv(this.addr,t)}function l1(e,t){e.uniform1uiv(this.addr,t)}function u1(e,t){e.uniform2uiv(this.addr,t)}function d1(e,t){e.uniform3uiv(this.addr,t)}function f1(e,t){e.uniform4uiv(this.addr,t)}function p1(e,t,n){let r=this.cache,i=t.length,a=r_(n,i),o;t_(r,a)||(e.uniform1iv(this.addr,a),n_(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?y_(_g):gg;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function m1(e,t,n){let r=this.cache,i=t.length,a=r_(n,i);t_(r,a)||(e.uniform1iv(this.addr,a),n_(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||bg,a[e])}function h1(e,t,n){let r=this.cache,i=t.length,a=r_(n,i),o;t_(r,a)||(e.uniform1iv(this.addr,a),n_(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?y_(vg):xg;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function g1(e,t,n){let r=this.cache,i=t.length,a=r_(n,i);t_(r,a)||(e.uniform1iv(this.addr,a),n_(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||yg,a[e])}function _1(e){switch(e){case 5126:return T_;case 35664:return E_;case 35665:return e1;case 35666:return t1;case 35674:return n1;case 35675:return r1;case 35676:return i1;case 5124:case 35670:return a1;case 35667:case 35671:return o1;case 35668:case 35672:return s1;case 35669:case 35673:return c1;case 5125:return l1;case 36294:return u1;case 36295:return d1;case 36296:return f1;case 35678:case 36198:case 36298:case 36306:case 35682:return p1;case 35679:case 36299:case 36307:return m1;case 35680:case 36300:case 36308:case 36293:return h1;case 36289:case 36303:case 36311:case 36292:return g1}}var v1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=w_(t.type)}},y1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=_1(t.type)}},b1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},x1=/(\w+)(\])?(\[|\.)?/g;function S1(e,t){e.seq.push(t),e.map[t.id]=t}function C1(e,t,n){let r=e.name,i=r.length;for(x1.lastIndex=0;;){let a=x1.exec(r),o=x1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){S1(n,l===void 0?new v1(s,e,t):new y1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new b1(s),S1(n,e)),n=e}}}var w1=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);C1(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function T1(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var E1=37297,e0=0;function t0(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var n0=new H;function r0(e){Cn._getMatrix(n0,Cn.workingColorSpace,e);let t=`mat3( ${n0.elements.map(e=>e.toFixed(4))} )`;switch(Cn.getTransfer(e)){case pt:return[t,`LinearTransferOETF`];case mt:return[t,`sRGBTransferOETF`];default:return R(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function i0(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+t0(e.getShaderSource(t),r)}return i}var a0={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},o0=new V;function s0(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function c0(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function l0(e){return e!==``}function u0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function d0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var f0=/^[ \t]*#include +<([\w\d./]+)>/gm;function p0(e){return e.replace(f0,m0)}function m0(e,t){let n=th[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return p0(n)}var h0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function g0(e){return e.replace(h0,_0)}function _0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function v0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var y0={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},b0={302:`ENVMAP_MODE_REFRACTION`},x0={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function S0(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return y0[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:b0[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:x0[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(l0).join(`
`),p=s0(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(l0).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(l0).join(`
`)).length>0&&(g+=`
`)):(h=[v0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(l0).join(`
`),g=[v0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:th.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=a0[t];return n===void 0?(R(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,th.colorspace_pars_fragment,function(e,t){let n=r0(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(Cn.getLuminanceCoefficients(o0),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${o0.x.toFixed(4)}, ${o0.y.toFixed(4)}, ${o0.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(l0).join(`
`)),o=p0(o),o=u0(o,n),o=d0(o,n),s=p0(s),s=u0(s,n),s=d0(s,n),o=g0(o),s=g0(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=T1(i,i.VERTEX_SHADER,v),x=T1(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=i0(i,b,`vertex`),n=i0(i,x,`fragment`);z(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):R(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new w1(i,m),w=c0(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,E1)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=e0++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var C0=0,w0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new T0(e),t.set(e,n)),n}},T0=class{constructor(e){this.id=C0++,this.code=e,this.usedTimes=0}};function E0(e,t,n,r,i,a){let o=new Cr,s=new w0,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&R(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=ph[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let ee=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,te=!!i.map,P=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,ce=!!i.displacementMap,le=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,we=me&&!!i.diffuseRoughnessMap,Te=_e&&!!i.iridescenceMap,Ee=_e&&!!i.iridescenceThicknessMap,et=ve&&!!i.sheenColorMap,tt=ve&&!!i.sheenRoughnessMap,nt=!!i.specularMap,rt=!!i.specularColorMap,it=!!i.specularIntensityMap,at=ye&&!!i.transmissionMap,ot=ye&&!!i.thicknessMap,st=!!i.gradientMap,F=!!i.alphaMap,ct=i.alphaTest>0,lt=!!i.alphaHash,ut=!!i.extensions,I=0;i.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(I=e.toneMapping);let dt=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ft={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:ee===null?e.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:Cn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?dt.length-1:null,envMapSize:re?dt[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:ce,emissiveMap:le,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:we,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:Te,iridescenceThicknessMap:Ee,sheen:ve,sheenColorMap:et,sheenRoughnessMap:tt,specularMap:nt,specularColorMap:rt,specularIntensityMap:it,transmission:ye,transmissionMap:at,thicknessMap:ot,gradientMap:st,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:F,alphaTest:ct,alphaHash:lt,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:ce&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:ue&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ee&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:et&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:tt&&p(i.sheenRoughnessMap.channel),specularMapUv:nt&&p(i.specularMap.channel),specularColorMapUv:rt&&p(i.specularColorMap.channel),specularIntensityMapUv:it&&p(i.specularIntensityMap.channel),transmissionMapUv:at&&p(i.transmissionMap.channel),thicknessMapUv:ot&&p(i.thicknessMap.channel),alphaMapUv:F&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||F),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:I,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&Cn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&Cn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ut&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ut&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ft.vertexUv1s=c.has(1),ft.vertexUv2s=c.has(2),ft.vertexUv3s=c.has(3),c.clear(),ft},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(m(t,e),h(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=ph[t];n=_f.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new S0(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function ev(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function tv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function nv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rv(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||tv),r.length>1&&r.sort(t||nv),i.length>1&&i.sort(t||nv)}}}function iv(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new rv,e.set(t,[i])):n>=r.length?(i=new rv,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function av(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new U};break;case`SpotLight`:n={position:new V,direction:new V,color:new U,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new U,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new U,groundColor:new U};break;case`RectAreaLight`:n={color:new U,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function ov(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var sv=0;function cv(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function lv(e){let t=new av,n=ov(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new V,a=new fr,o=new fr;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(cv);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=G.LTC_FLOAT_1,r.rectAreaLTC2=G.LTC_FLOAT_2):(r.rectAreaLTC1=G.LTC_HALF_1,r.rectAreaLTC2=G.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=sv++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function uv(e){let t=new lv(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function dv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new uv(e),t.set(n,[a])):r>=i.length?(a=new uv(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var fv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,pv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,mv=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],hv=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],gv=new fr,_v=new V,vv=new V;function yv(e,t,n){let i=new ol,a=new B,s=new B,c=new sr,l=new wf,u=new Tf,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},_=new bf({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:fv,fragmentShader:pv}),v=_.clone();v.defines.HORIZONTAL_PASS=1;let y=new So;y.setAttribute(`position`,new io(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new W(y,_),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(R(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.state;_.setBlending(0),_.buffers.depth.getReversed()===!0?_.buffers.color.setClear(0,0,0,0):_.buffers.color.setClear(1,1,1,1),_.buffers.depth.setTest(!0),_.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){R(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),s.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(s.x=Math.floor(f/y.x),a.x=s.x*y.x,p.mapSize.x=s.x),a.y>f&&(s.y=Math.floor(f/y.y),a.y=s.y*y.y,p.mapSize.y=s.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){R(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new lr(a.x,a.y,{format:k,type:g,minFilter:o,magFilter:o,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new dl(a.x,a.y,h),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=T,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r}else d.isPointLight?(p.map=new nh(a.x),p.map.depthTexture=new fl(a.x,m)):(p.map=new lr(a.x,a.y),p.map.depthTexture=new dl(a.x,a.y,m)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=T,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=o,p.map.depthTexture.magFilter=o):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=r,p.map.depthTexture.magFilter=r);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let r=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),_v.setFromMatrixPosition(d.matrixWorld),e.position.copy(_v),vv.copy(e.position),vv.add(mv[t]),e.up.copy(hv[t]),e.lookAt(vv),e.updateMatrixWorld(),n.makeTranslation(-_v.x,-_v.y,-_v.z),gv.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(gv,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),_.viewport(c)}i=p.getFrustum(t),E(n,l,r,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);_.defines.VSM_SAMPLES!==n.blurSamples&&(_.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,_.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new lr(a.x,a.y,{format:k,type:g}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),_.uniforms.shadow_pass.value=n.map.depthTexture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,_,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function E(n,r,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),s=n.material;if(Array.isArray(s)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)E(l[e],r,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function bv(e,t){let n=new function(){let t=!1,n=new sr,r=null,i=new sr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=tn[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,ee=0,j=e.getParameter(e.VERSION);j.indexOf(`WebGL`)===-1?j.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),A=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(j)[1]),A=ee>=1);let M=null,N={},te=e.getParameter(e.SCISSOR_BOX),P=e.getParameter(e.VIEWPORT),ne=new sr().fromArray(te),re=new sr().fromArray(P);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),de(!1),fe(1),oe(e.CULL_FACE),ue(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function se(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(se(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:z(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:z(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:z(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:z(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ce[n],ce[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function de(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function fe(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function pe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):se(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:se,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ue,setMaterial:function(t,a){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),de(o),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:de,setCullFace:fe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:pe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){z(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){z(`WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new U(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function xv(l,u,d,f,p,m,h){let g=u.has(`WEBGL_multisampled_render_to_texture`)?u.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new B,y=new WeakMap,b=new Set,x,S=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function D(e,t){return T?new OffscreenCanvas(e,t):xt(`canvas`)}function O(e,t,n){let r=1,i=rt(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=D(n,a));let o=t?D(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),R(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&R(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function k(e){return e.type===1015&&(u.has(`OES_texture_float_linear`)===!1||u.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function A(e){l.generateMipmap(e)}function ee(e){return e.isWebGLCubeRenderTarget?l.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?l.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?l.TEXTURE_2D_ARRAY:l.TEXTURE_2D}function j(e,t,n,r,i,a=!1){if(e!==null){if(l[e]!==void 0)return l[e];R(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let o;r&&((o=u.get(`EXT_texture_norm16`))||R(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let s=t;if(t===l.RED&&(n===l.FLOAT&&(s=l.R32F),n===l.HALF_FLOAT&&(s=l.R16F),n===l.UNSIGNED_BYTE&&(s=l.R8),n===l.UNSIGNED_SHORT&&o&&(s=o.R16_EXT),n===l.SHORT&&o&&(s=o.R16_SNORM_EXT)),t===l.RED_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.R8UI),n===l.UNSIGNED_SHORT&&(s=l.R16UI),n===l.UNSIGNED_INT&&(s=l.R32UI),n===l.BYTE&&(s=l.R8I),n===l.SHORT&&(s=l.R16I),n===l.INT&&(s=l.R32I)),t===l.RG&&(n===l.FLOAT&&(s=l.RG32F),n===l.HALF_FLOAT&&(s=l.RG16F),n===l.UNSIGNED_BYTE&&(s=l.RG8),n===l.UNSIGNED_SHORT&&o&&(s=o.RG16_EXT),n===l.SHORT&&o&&(s=o.RG16_SNORM_EXT)),t===l.RG_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RG8UI),n===l.UNSIGNED_SHORT&&(s=l.RG16UI),n===l.UNSIGNED_INT&&(s=l.RG32UI),n===l.BYTE&&(s=l.RG8I),n===l.SHORT&&(s=l.RG16I),n===l.INT&&(s=l.RG32I)),t===l.RGB_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGB8UI),n===l.UNSIGNED_SHORT&&(s=l.RGB16UI),n===l.UNSIGNED_INT&&(s=l.RGB32UI),n===l.BYTE&&(s=l.RGB8I),n===l.SHORT&&(s=l.RGB16I),n===l.INT&&(s=l.RGB32I)),t===l.RGBA_INTEGER&&(n===l.UNSIGNED_BYTE&&(s=l.RGBA8UI),n===l.UNSIGNED_SHORT&&(s=l.RGBA16UI),n===l.UNSIGNED_INT&&(s=l.RGBA32UI),n===l.BYTE&&(s=l.RGBA8I),n===l.SHORT&&(s=l.RGBA16I),n===l.INT&&(s=l.RGBA32I)),t===l.RGB&&(n===l.UNSIGNED_SHORT&&o&&(s=o.RGB16_EXT),n===l.SHORT&&o&&(s=o.RGB16_SNORM_EXT),n===l.UNSIGNED_INT_5_9_9_9_REV&&(s=l.RGB9_E5),n===l.UNSIGNED_INT_10F_11F_11F_REV&&(s=l.R11F_G11F_B10F)),t===l.RGBA){let e=a?pt:Cn.getTransfer(i);n===l.FLOAT&&(s=l.RGBA32F),n===l.HALF_FLOAT&&(s=l.RGBA16F),n===l.UNSIGNED_BYTE&&(s=e===`srgb`?l.SRGB8_ALPHA8:l.RGBA8),n===l.UNSIGNED_SHORT&&o&&(s=o.RGBA16_EXT),n===l.SHORT&&o&&(s=o.RGBA16_SNORM_EXT),n===l.UNSIGNED_SHORT_4_4_4_4&&(s=l.RGBA4),n===l.UNSIGNED_SHORT_5_5_5_1&&(s=l.RGB5_A1)}return(s===l.R16F||s===l.R32F||s===l.RG16F||s===l.RG32F||s===l.RGBA16F||s===l.RGBA32F)&&u.get(`EXT_color_buffer_float`),s}function M(e,t){let n;return e?t===null||t===1014||t===1020?n=l.DEPTH24_STENCIL8:t===1015?n=l.DEPTH32F_STENCIL8:t===1012&&(n=l.DEPTH24_STENCIL8,R(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=l.DEPTH_COMPONENT24:t===1015?n=l.DEPTH_COMPONENT32F:t===1012&&(n=l.DEPTH_COMPONENT16),n}function N(e,t){return k(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function te(e){let t=new WeakRef(e);f.get(e).__ref=t,C.add(t),w.register(e,t,t)}function P(e){let t=f.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function ne(e){ie(e.target)}function re(e){ae(e.target)}function ie(e){e.removeEventListener(`dispose`,ne),P(e),oe(e),e.isVideoTexture&&y.delete(e),e.isHTMLTexture&&b.delete(e)}function ae(e){e.removeEventListener(`dispose`,re),P(e),ce(e)}function oe(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&se(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function se(e){let t=f.get(e);l.deleteTexture(t.__webglTexture);let n=e.source,r=S.get(n);delete r[t.__cacheKey],h.memory.textures--}function ce(e){let t=f.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&ie(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)l.deleteFramebuffer(t.__webglFramebuffer[e][n]);else l.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)l.deleteFramebuffer(t.__webglFramebuffer[e]);else l.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&l.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&l.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&l.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&l.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=f.get(r[e]);t.__webglTexture&&(l.deleteTexture(t.__webglTexture),h.memory.textures--),f.remove(r[e])}f.remove(e)}let le=0;function ue(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function de(e,t){let n=f.get(e);if(e.isVideoTexture&&function(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)R(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)R(`WebGLRenderer: Texture marked for update but image is incomplete`);else{be(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);d.bindTexture(l.TEXTURE_2D,n.__webglTexture,l.TEXTURE0+t)}function fe(e,t){let n=f.get(e);e.version>0&&n.__version!==e.version?xe(n,e,t):d.bindTexture(l.TEXTURE_CUBE_MAP,n.__webglTexture,l.TEXTURE0+t)}let pe={[e]:l.REPEAT,[t]:l.CLAMP_TO_EDGE,[n]:l.MIRRORED_REPEAT},me={[r]:l.NEAREST,[i]:l.NEAREST_MIPMAP_NEAREST,[a]:l.NEAREST_MIPMAP_LINEAR,[o]:l.LINEAR,[s]:l.LINEAR_MIPMAP_NEAREST,[c]:l.LINEAR_MIPMAP_LINEAR},he={512:l.NEVER,519:l.ALWAYS,513:l.LESS,515:l.LEQUAL,514:l.EQUAL,518:l.GEQUAL,516:l.GREATER,517:l.NOTEQUAL};function ge(e,t){let n=t.magFilter,a=t.minFilter;if(t.type===1015&&t.format!==1026&&t.format!==1027&&u.has(`OES_texture_float_linear`)===!1&&((n!==1003||a!==1003&&a!==1004)&&Et(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),n=r,a=a!==1003&&a!==1006&&t.mipmaps.length>0?i:r),l.texParameteri(e,l.TEXTURE_WRAP_S,pe[t.wrapS]),l.texParameteri(e,l.TEXTURE_WRAP_T,pe[t.wrapT]),(e===l.TEXTURE_3D||e===l.TEXTURE_2D_ARRAY)&&l.texParameteri(e,l.TEXTURE_WRAP_R,pe[t.wrapR]),l.texParameteri(e,l.TEXTURE_MAG_FILTER,me[n]),l.texParameteri(e,l.TEXTURE_MIN_FILTER,me[a]),t.compareFunction&&(l.texParameteri(e,l.TEXTURE_COMPARE_MODE,l.COMPARE_REF_TO_TEXTURE),l.texParameteri(e,l.TEXTURE_COMPARE_FUNC,he[t.compareFunction])),u.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&u.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||f.get(t).__currentAnisotropy){let n=u.get(`EXT_texture_filter_anisotropic`);l.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,p.getMaxAnisotropy())),f.get(t).__currentAnisotropy=t.anisotropy}}}function _e(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,ne),te(t));let r=t.source,i=S.get(r);i===void 0&&(i={},S.set(r,i));let a=ue(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:l.createTexture(),usedTimes:0},h.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&se(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function ve(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ye(e,t,n,r){let i=e.updateRanges;if(i.length===0)d.texSubImage2D(l.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=ve(r.start,t.width,4),c=ve(n.start,t.width,4);r.start<=o+1&&s===c&&ve(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let o=d.getParameter(l.UNPACK_ROW_LENGTH),s=d.getParameter(l.UNPACK_SKIP_PIXELS),c=d.getParameter(l.UNPACK_SKIP_ROWS);d.pixelStorei(l.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],o=Math.floor(a.start/4),s=Math.ceil(a.count/4),c=o%t.width,u=Math.floor(o/t.width),f=s;d.pixelStorei(l.UNPACK_SKIP_PIXELS,c),d.pixelStorei(l.UNPACK_SKIP_ROWS,u),d.texSubImage2D(l.TEXTURE_2D,0,c,u,f,1,n,r,t.data)}e.clearUpdateRanges(),d.pixelStorei(l.UNPACK_ROW_LENGTH,o),d.pixelStorei(l.UNPACK_SKIP_PIXELS,s),d.pixelStorei(l.UNPACK_SKIP_ROWS,c)}}function be(e,t,n){let r=l.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=l.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=l.TEXTURE_3D);let i=_e(e,t),a=t.source;d.bindTexture(r,e.__webglTexture,l.TEXTURE0+n);let o=f.get(a);if(a.version!==o.__version||i===!0){if(d.activeTexture(l.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=Cn.getPrimaries(Cn.workingColorSpace),n=t.colorSpace===``?null:Cn.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment);let s=O(t.image,!1,p.maxTextureSize);s=nt(t,s);let c=m.convert(t.format,t.colorSpace),u=m.convert(t.type),f=j(t.internalFormat,c,u,t.normalized,t.colorSpace,t.isVideoTexture);ge(r,t);let h,g=t.mipmaps,_=t.isVideoTexture!==!0,v=o.__version===void 0||i===!0,y=a.dataReady,x=N(t,s);if(t.isDepthTexture)f=M(t.format===E,t.type),v&&(_?d.texStorage2D(l.TEXTURE_2D,1,f,s.width,s.height):d.texImage2D(l.TEXTURE_2D,0,f,s.width,s.height,0,c,u,null));else if(t.isDataTexture){if(g.length>0){_&&v&&d.texStorage2D(l.TEXTURE_2D,x,f,g[0].width,g[0].height);for(let e=0,t=g.length;e<t;e++)h=g[e],_?y&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,h.width,h.height,c,u,h.data):d.texImage2D(l.TEXTURE_2D,e,f,h.width,h.height,0,c,u,h.data);t.generateMipmaps=!1}else _?(v&&d.texStorage2D(l.TEXTURE_2D,x,f,s.width,s.height),y&&ye(t,s,c,u)):d.texImage2D(l.TEXTURE_2D,0,f,s.width,s.height,0,c,u,s.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){_&&v&&d.texStorage3D(l.TEXTURE_2D_ARRAY,x,f,g[0].width,g[0].height,s.depth);for(let e=0,n=g.length;e<n;e++)if(h=g[e],t.format!==1023){if(c!==null){if(_){if(y){if(t.layerUpdates.size>0){let n=wm(h.width,h.height,t.format,t.type);for(let r of t.layerUpdates){let t=h.data.subarray(r*n/h.data.BYTES_PER_ELEMENT,(r+1)*n/h.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,e,0,0,r,h.width,h.height,1,c,t)}}else d.compressedTexSubImage3D(l.TEXTURE_2D_ARRAY,e,0,0,0,h.width,h.height,s.depth,c,h.data)}}else d.compressedTexImage3D(l.TEXTURE_2D_ARRAY,e,f,h.width,h.height,s.depth,0,h.data,0,0)}else R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?y&&d.texSubImage3D(l.TEXTURE_2D_ARRAY,e,0,0,0,h.width,h.height,s.depth,c,u,h.data):d.texImage3D(l.TEXTURE_2D_ARRAY,e,f,h.width,h.height,s.depth,0,c,u,h.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{_&&v&&d.texStorage2D(l.TEXTURE_2D,x,f,g[0].width,g[0].height);for(let e=0,n=g.length;e<n;e++)h=g[e],t.format===1023?_?y&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,h.width,h.height,c,u,h.data):d.texImage2D(l.TEXTURE_2D,e,f,h.width,h.height,0,c,u,h.data):c===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?y&&d.compressedTexSubImage2D(l.TEXTURE_2D,e,0,0,h.width,h.height,c,h.data):d.compressedTexImage2D(l.TEXTURE_2D,e,f,h.width,h.height,0,h.data)}}else if(t.isDataArrayTexture){if(_){if(v&&d.texStorage3D(l.TEXTURE_2D_ARRAY,x,f,s.width,s.height,s.depth),y){if(t.layerUpdates.size>0){let e=wm(s.width,s.height,t.format,t.type);for(let n of t.layerUpdates){let t=s.data.subarray(n*e/s.data.BYTES_PER_ELEMENT,(n+1)*e/s.data.BYTES_PER_ELEMENT);d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,n,s.width,s.height,1,c,u,t)}t.clearLayerUpdates()}else d.texSubImage3D(l.TEXTURE_2D_ARRAY,0,0,0,0,s.width,s.height,s.depth,c,u,s.data)}}else d.texImage3D(l.TEXTURE_2D_ARRAY,0,f,s.width,s.height,s.depth,0,c,u,s.data)}else if(t.isData3DTexture)_?(v&&d.texStorage3D(l.TEXTURE_3D,x,f,s.width,s.height,s.depth),y&&d.texSubImage3D(l.TEXTURE_3D,0,0,0,0,s.width,s.height,s.depth,c,u,s.data)):d.texImage3D(l.TEXTURE_3D,0,f,s.width,s.height,s.depth,0,c,u,s.data);else if(t.isFramebufferTexture){if(v){if(_)d.texStorage2D(l.TEXTURE_2D,x,f,s.width,s.height);else{let e=s.width,t=s.height;for(let n=0;n<x;n++)d.texImage2D(l.TEXTURE_2D,n,f,e,t,0,c,u,null),e>>=1,t>>=1}}}else if(t.isHTMLTexture){if(typeof l.texElementSubImage2D==`function`){let n=l.canvas,r;if(n.getAttribute(`content`)!==`drawable`&&n.setAttribute(`content`,`drawable`),s.hasAttribute(`drawable`)||s.setAttribute(`drawable`,``),s.parentNode!==n){n.appendChild(s),b.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}try{r=n.getElementImageDefaultSize(s)}catch(e){if(e.name!==`InvalidStateError`)throw e;n.requestPaint();return}let i=Math.ceil(r.width),a=Math.ceil(r.height);if(i===0||a===0)return;(v||e.__width!==i||e.__height!==a)&&(d.texImage2D(l.TEXTURE_2D,0,l.RGBA8,i,a,0,l.RGBA,l.UNSIGNED_BYTE,null),e.__width=i,e.__height=a),l.texElementSubImage2D(l.TEXTURE_2D,0,0,0,s,{width:i,height:a}),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&v){let e=rt(g[0]);d.texStorage2D(l.TEXTURE_2D,x,f,e.width,e.height)}for(let e=0,t=g.length;e<t;e++)h=g[e],_?y&&d.texSubImage2D(l.TEXTURE_2D,e,0,0,c,u,h):d.texImage2D(l.TEXTURE_2D,e,f,c,u,h);t.generateMipmaps=!1}else if(_){if(v){let e=rt(s);d.texStorage2D(l.TEXTURE_2D,x,f,e.width,e.height)}y&&d.texSubImage2D(l.TEXTURE_2D,0,0,0,c,u,s)}else d.texImage2D(l.TEXTURE_2D,0,f,c,u,s);k(t)&&t.mipmapsAutoUpdate===!0&&A(r),o.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function xe(e,t,n){if(t.image.length!==6)return;let r=_e(e,t),i=t.source;d.bindTexture(l.TEXTURE_CUBE_MAP,e.__webglTexture,l.TEXTURE0+n);let a=f.get(i);if(i.version!==a.__version||r===!0){d.activeTexture(l.TEXTURE0+n);let e=Cn.getPrimaries(Cn.workingColorSpace),o=t.colorSpace===``?null:Cn.getPrimaries(t.colorSpace),s=t.colorSpace===``||e===o?l.NONE:l.BROWSER_DEFAULT_WEBGL;d.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,t.flipY),d.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),d.pixelStorei(l.UNPACK_ALIGNMENT,t.unpackAlignment),d.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,s);let c=t.isCompressedTexture||t.image[0].isCompressedTexture,u=t.image[0]&&t.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!c&&!u?f[e]=O(t.image[e],!0,p.maxCubemapSize):f[e]=u?t.image[e].image:t.image[e],f[e]=nt(t,f[e]);let h=f[0],g=m.convert(t.format,t.colorSpace),_=m.convert(t.type),v=j(t.internalFormat,g,_,t.normalized,t.colorSpace),y=t.isVideoTexture!==!0,b=a.__version===void 0||r===!0,x=i.dataReady,S=N(t,h),C;if(ge(l.TEXTURE_CUBE_MAP,t),t.isDepthTexture){if(v=M(t.format===E,t.type),b){if(y)d.texStorage2D(l.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let e=0;e<6;e++)d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,h.width,h.height,0,g,_,null)}}else if(c){y&&b&&d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let e=0;e<6;e++){C=f[e].mipmaps;for(let n=0;n<C.length;n++){let r=C[n];t.format===1023?y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,_,r.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,g,_,r.data):g===null?R(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,g,r.data):d.compressedTexImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,v,r.width,r.height,0,r.data)}}}else{if(C=t.mipmaps,y&&b){C.length>0&&S++;let e=rt(f[0]);d.texStorage2D(l.TEXTURE_CUBE_MAP,S,v,e.width,e.height)}for(let e=0;e<6;e++)if(u){y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,f[e].width,f[e].height,g,_,f[e].data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,f[e].width,f[e].height,0,g,_,f[e].data);for(let t=0;t<C.length;t++){let n=C[t].image[e].image;y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,g,_,n.data):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,n.width,n.height,0,g,_,n.data)}}else{y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,g,_,f[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,v,g,_,f[e]);for(let t=0;t<C.length;t++){let n=C[t];y?x&&d.texSubImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,g,_,n.image[e]):d.texImage2D(l.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,v,g,_,n.image[e])}}}k(t)&&t.mipmapsAutoUpdate===!0&&A(l.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function Se(e,t,n,r,i,a){let o=m.convert(n.format,n.colorSpace),s=m.convert(n.type),c=j(n.internalFormat,o,s,n.normalized,n.colorSpace),u=f.get(t),p=f.get(n);if(p.__renderTarget=t,!u.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===l.TEXTURE_3D||i===l.TEXTURE_2D_ARRAY?d.texImage3D(i,a,c,e,n,t.depth,0,o,s,null):d.texImage2D(i,a,c,e,n,0,o,s,null)}d.bindFramebuffer(l.FRAMEBUFFER,e),tt(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,r,i,p.__webglTexture,0,et(t)):(i===l.TEXTURE_2D||i>=l.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=l.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&l.framebufferTexture2D(l.FRAMEBUFFER,r,i,p.__webglTexture,a),d.bindFramebuffer(l.FRAMEBUFFER,null)}function Ce(e,t,n){if(l.bindRenderbuffer(l.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=M(t.stencilBuffer,i),o=t.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;tt(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,et(t),a,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,et(t),a,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,a,t.width,t.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,o,l.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=m.convert(i.format,i.colorSpace),o=m.convert(i.type),s=j(i.internalFormat,a,o,i.normalized,i.colorSpace);tt(t)?g.renderbufferStorageMultisampleEXT(l.RENDERBUFFER,et(t),s,t.width,t.height):n?l.renderbufferStorageMultisample(l.RENDERBUFFER,et(t),s,t.width,t.height):l.renderbufferStorage(l.RENDERBUFFER,s,t.width,t.height)}}l.bindRenderbuffer(l.RENDERBUFFER,null)}function we(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(l.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=f.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?fe(t.depthTexture,0):de(t.depthTexture,0);let o=i.__webglTexture,s=et(t),c=r?l.TEXTURE_CUBE_MAP_POSITIVE_X+n:l.TEXTURE_2D,u=t.depthTexture.format===1027?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)tt(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else if(t.depthTexture.format===1027)tt(t)?g.framebufferTexture2DMultisampleEXT(l.FRAMEBUFFER,u,c,o,0,s):l.framebufferTexture2D(l.FRAMEBUFFER,u,c,o,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Te(e){let t=f.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)we(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?we(t.__webglFramebuffer[0],e,0):we(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=l.createRenderbuffer(),Ce(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];l.bindRenderbuffer(l.RENDERBUFFER,i),l.framebufferRenderbuffer(l.FRAMEBUFFER,r,l.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer[0]):d.bindFramebuffer(l.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=l.createRenderbuffer(),Ce(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;l.bindRenderbuffer(l.RENDERBUFFER,r),l.framebufferRenderbuffer(l.FRAMEBUFFER,n,l.RENDERBUFFER,r)}d.bindFramebuffer(l.FRAMEBUFFER,null)}let Ee=[];function et(e){return Math.min(p.maxSamples,e.samples)}function tt(e){let t=f.get(e);return e.samples>0&&u.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function nt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Cn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&R(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):z(`WebGLTextures: Unsupported texture color space:`,n)),t}function rt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=function(){let e=le;return e>=p.maxTextures&&R(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),le+=1,e},this.resetTextureUnits=function(){le=0},this.getTextureUnits=function(){return le},this.setTextureUnits=function(e){le=e},this.setTexture2D=de,this.setTexture2DArray=function(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?be(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),d.bindTexture(l.TEXTURE_2D_ARRAY,n.__webglTexture,l.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=f.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?be(n,e,t):d.bindTexture(l.TEXTURE_3D,n.__webglTexture,l.TEXTURE0+t)},this.setTextureCube=fe,this.rebindTextures=function(e,t,n){let r=f.get(e);t!==void 0&&Se(r.__webglFramebuffer,e,e.texture,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,0),n!==void 0&&Te(e)},this.setupRenderTarget=function(e){let t=e.texture,n=f.get(e),r=f.get(t);e.addEventListener(`dispose`,re),te(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,o=i.length>1;if(o||(r.__webglTexture===void 0&&(r.__webglTexture=l.createTexture()),r.__version=t.version,h.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=l.createFramebuffer()}else n.__webglFramebuffer[e]=l.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=l.createFramebuffer()}else n.__webglFramebuffer=l.createFramebuffer();if(o)for(let e=0,t=i.length;e<t;e++){let t=f.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=l.createTexture(),h.memory.textures++)}if(e.samples>0&&tt(e)===!1){n.__webglMultisampledFramebuffer=l.createFramebuffer(),n.__webglColorRenderbuffer=[],d.bindFramebuffer(l.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=l.createRenderbuffer(),l.bindRenderbuffer(l.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=m.convert(r.format,r.colorSpace),o=m.convert(r.type),s=j(r.internalFormat,a,o,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),c=et(e);l.renderbufferStorageMultisample(l.RENDERBUFFER,c,s,e.width,e.height),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+t,l.RENDERBUFFER,n.__webglColorRenderbuffer[t])}l.bindRenderbuffer(l.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=l.createRenderbuffer(),Ce(n.__webglDepthRenderbuffer,e,!0)),d.bindFramebuffer(l.FRAMEBUFFER,null)}}if(a){d.bindTexture(l.TEXTURE_CUBE_MAP,r.__webglTexture),ge(l.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)Se(n.__webglFramebuffer[r][i],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else Se(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,l.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);k(t)?A(l.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&l.texParameteri(l.TEXTURE_CUBE_MAP,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}else if(o){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=f.get(r),o=l.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(o=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(o,a.__webglTexture),ge(o,r),Se(n.__webglFramebuffer,e,r,l.COLOR_ATTACHMENT0+t,o,0),k(r)&&A(o)}d.unbindTexture()}else{let i=l.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?l.TEXTURE_3D:l.TEXTURE_2D_ARRAY),d.bindTexture(i,r.__webglTexture),ge(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)Se(n.__webglFramebuffer[r],e,t,l.COLOR_ATTACHMENT0,i,r);else Se(n.__webglFramebuffer,e,t,l.COLOR_ATTACHMENT0,i,0);k(t)?A(i):t.mipmaps.length>0&&l.texParameteri(i,l.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),d.unbindTexture()}e.depthBuffer&&Te(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(k(r)&&r.mipmapsAutoUpdate===!0){let t=ee(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),A(t),d.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(tt(e)===!1){let t=e.textures,n=e.width,r=e.height,i=l.COLOR_BUFFER_BIT,a=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT,o=f.get(e),s=t.length>1;if(s)for(let e=0;e<t.length;e++)d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,null),d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,null,0);d.bindFramebuffer(l.READ_FRAMEBUFFER,o.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer[0]):d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=l.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=l.STENCIL_BUFFER_BIT)),s){l.framebufferRenderbuffer(l.READ_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.RENDERBUFFER,o.__webglColorRenderbuffer[c]);let e=f.get(t[c]).__webglTexture;l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,e,0)}l.blitFramebuffer(0,0,n,r,0,0,n,r,i,l.NEAREST),_===!0&&(Ee.length=0,Ee.push(l.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Ee.push(a),l.invalidateFramebuffer(l.READ_FRAMEBUFFER,Ee))}if(d.bindFramebuffer(l.READ_FRAMEBUFFER,null),d.bindFramebuffer(l.DRAW_FRAMEBUFFER,null),s)for(let e=0;e<t.length;e++){d.bindFramebuffer(l.FRAMEBUFFER,o.__webglMultisampledFramebuffer),l.framebufferRenderbuffer(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.RENDERBUFFER,o.__webglColorRenderbuffer[e]);let n=f.get(t[e]).__webglTexture;d.bindFramebuffer(l.FRAMEBUFFER,o.__webglFramebuffer),l.framebufferTexture2D(l.DRAW_FRAMEBUFFER,l.COLOR_ATTACHMENT0+e,l.TEXTURE_2D,n,0)}d.bindFramebuffer(l.DRAW_FRAMEBUFFER,o.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&_){let t=e.stencilBuffer?l.DEPTH_STENCIL_ATTACHMENT:l.DEPTH_ATTACHMENT;l.invalidateFramebuffer(l.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=Te,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=tt,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ae(t):ie(t))}C.clear(),b.clear()}}function Sv(e,t){return{convert:function(n,r=``){let i,a=Cn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Cv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tv=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new pl(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new bf({vertexShader:Cv,fragmentShader:wv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new W(new af(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ev=class extends nn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,u=null,d=null,f=null,p=null,h=null,g=typeof XRWebGLBinding<`u`,_=new Tv,v={},b=t.getContextAttributes(),x=null,S=null,C=[],D=[],O=new B,k=null,A=null,ee=new am;ee.viewport=new sr;let j=new am;j.viewport=new sr;let M=[ee,j],N=new pm,te=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new _i,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new _i,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new _i,C[e]=t),t.getHandSpace()};function ne(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function re(){r.removeEventListener(`select`,ne),r.removeEventListener(`selectstart`,ne),r.removeEventListener(`selectend`,ne),r.removeEventListener(`squeeze`,ne),r.removeEventListener(`squeezestart`,ne),r.removeEventListener(`squeezeend`,ne),r.removeEventListener(`end`,re),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<C.length;e++){let t=D[e];t!==null&&(D[e]=null,C[e].disconnect(t))}te=null,P=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,ce.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&R(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return h},this.getSession=function(){return r},this.setSession=async function(u){if((r=u)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,ne),r.addEventListener(`selectstart`,ne),r.addEventListener(`selectend`,ne),r.addEventListener(`squeeze`,ne),r.addEventListener(`squeezestart`,ne),r.addEventListener(`squeezeend`,ne),r.addEventListener(`end`,re),r.addEventListener(`inputsourceschange`,ie),b.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?E:T,a=b.stencil?y:m);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new lr(f.textureWidth,f.textureHeight,{format:w,type:l,depthTexture:new dl(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new lr(p.framebufferWidth,p.framebufferHeight,{format:w,type:l,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ce.setContext(r),ce.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function ae(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),N.near=j.near=ee.near=t,N.far=j.far=ee.far=n,(te!==N.near||P!==N.far)&&(r.updateRenderState({depthNear:N.near,depthFar:N.far}),te=N.near,P=N.far),N.layers.mask=e.layers.mask|6,ee.layers.mask=N.layers.mask&-5,j.layers.mask=N.layers.mask&-3;let i=e.parent,a=N.cameras;ae(N,i);for(let e=0;e<a.length;e++)ae(a[e],i);N.projectionMatrix.copy(ee.projectionMatrix),N.projectionMatrixInverse.copy(ee.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),oe(e,N,i)};function oe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=sn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(N)},this.getCameraTexture=function(e){return v[e]};let se=null,ce=new Em;ce.setAnimationLoop(function(t,i){if(u=i.getViewerPose(c||a),h=i,u!==null){let t=u.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==N.cameras.length&&(N.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=M[n];o===void 0&&(o=new am,o.layers.enable(n),o.viewport=new sr,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(N.matrix.copy(o.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),i===!0&&N.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new pl,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=D[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}se&&se(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),h=null}),this.setAnimationLoop=function(e){se=e},this.dispose=function(){}}},ey=new fr,ty=new H;ty.set(-1,0,0,0,1,0,0,0,1);function ny(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ey.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ty),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,gf(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ry(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?R(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):R(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var iy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ay=null;function oy(){return ay===null&&(ay=new bc(iy,16,16,k,g),ay.name=`DFG_LUT`,ay.minFilter=o,ay.magFilter=o,ay.wrapS=t,ay.wrapT=t,ay.generateMipmaps=!1,ay.needsUpdate=!0),ay}var sy=class{constructor(e={}){let{canvas:t=St(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:u=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:h=!1,outputBufferType:b=l}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);x=n.getContextAttributes().alpha}else x=a;let S=b,C=new Set([ee,A,O]),w=new Set([l,m,f,y,_,v]),T=new Uint32Array(4),E=new Int32Array(4),D={textures:[],min:[],max:[],resolution:[],intensity:[]},k=null,j=null,M=[],N=[],te=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,ne=!1,re=null,ie=null,ae=null,oe=null;this._outputColorSpace=ft;let se=0,ce=0,le=null,ue=-1,de=null,fe=new sr,pe=new sr,me=null,he=new U(0),ge=0,_e=t.width,ve=t.height,ye=1,be=null,xe=null,Se=new sr(0,0,_e,ve),Ce=new sr(0,0,_e,ve),we=!1,Te=new ol,Ee=new cl,et=!1,tt=!1,nt=new fr,rt=new V,it=new sr,at={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ot=!1;function st(){return le===null?ye:1}let F=n;function ct(e,n){return t.getContext(e,n)}let lt,ut,I,dt,L,pt,mt,ht,gt,_t,yt,bt,xt,Ct,Tt,Et,tn,nn,rn,an,on,sn,cn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:u,powerPreference:d,failIfMajorPerformanceCaveat:p};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,dn,!1),t.addEventListener(`webglcontextrestored`,fn,!1),t.addEventListener(`webglcontextcreationerror`,pn,!1),F===null){let t=`webgl2`;if((F=ct(t,e))===null)throw ct(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ln()}catch(e){throw t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),z(`WebGLRenderer: `+e.message),e}function ln(){lt=new cg(F),lt.init(),on=new Sv(F,lt),ut=new bh(F,lt,e,on),I=new bv(F,lt),ut.reversedDepthBuffer&&h&&I.buffers.depth.setReversed(!0),ie=F.createFramebuffer(),ae=F.createFramebuffer(),oe=F.createFramebuffer(),dt=new dg(F),L=new ev,pt=new xv(F,lt,I,L,ut,on,dt),mt=new sg(P),ht=new eh(F),sn=new vh(F,ht),gt=new lg(F,ht,dt,sn),_t=new pg(F,gt,ht,sn,dt),nn=new fg(F,ut,pt),Tt=new xh(L),yt=new E0(P,mt,lt,ut,sn,Tt),bt=new ny(P,L),xt=new iv,Ct=new dv(lt),tn=new _h(P,mt,I,_t,x,s),Et=new yv(P,_t,ut),cn=new ry(F,dt,ut,I),rn=new yh(F,lt,dt),an=new ug(F,lt,dt),dt.programs=yt.programs,P.capabilities=ut,P.extensions=lt,P.properties=L,P.renderLists=xt,P.shadowMap=Et,P.state=I,P.info=dt}S!==1009&&(te=new hg(S,t.width,t.height,o,r,i));let un=new Ev(P,F);this.xr=un,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=lt.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=lt.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(e){e!==void 0&&e!==ye&&(ye=e,this.setSize(_e,ve,!1))},this.getSize=function(e){return e.set(_e,ve)},this.setSize=function(e,n,r=!0){un.isPresenting?R(`WebGLRenderer: Can't change size while VR device is presenting.`):(_e=e,ve=n,t.width=Math.floor(e*ye),t.height=Math.floor(n*ye),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),te!==null&&te.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(_e*ye,ve*ye).floor()},this.setDrawingBufferSize=function(e,n,r){_e=e,ve=n,ye=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),te!==null&&te.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)z(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){R(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}te.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(Se)},this.setViewport=function(e,t,n,r){e.isVector4?Se.set(e.x,e.y,e.z,e.w):Se.set(e,t,n,r),I.viewport(fe.copy(Se).multiplyScalar(st()).round())},this.getScissor=function(e){return e.copy(Ce)},this.setScissor=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),I.scissor(pe.copy(Ce).multiplyScalar(st()).round())},this.getScissorTest=function(){return we},this.setScissorTest=function(e){I.setScissorTest(we=e)},this.setOpaqueSort=function(e){be=e},this.setTransparentSort=function(e){xe=e},this.getClearColor=function(e){return e.copy(tn.getClearColor())},this.setClearColor=function(){tn.setClearColor(...arguments)},this.getClearAlpha=function(){return tn.getClearAlpha()},this.setClearAlpha=function(){tn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(le!==null){let t=le.texture.format;e=C.has(t)}if(e){let e=le.texture.type,t=w.has(e),n=tn.getClearColor(),r=tn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,F.clearBufferuiv(F.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,F.clearBufferiv(F.COLOR,0,E))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),re=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dn,!1),t.removeEventListener(`webglcontextrestored`,fn,!1),t.removeEventListener(`webglcontextcreationerror`,pn,!1),te!==null&&te.dispose(),tn.dispose(),xt.dispose(),Ct.dispose(),pt.dispose(),L.dispose(),mt.dispose(),_t.dispose(),gt.dispose(),sn.dispose(),cn.dispose(),yt.dispose(),un.dispose(),un.removeEventListener(`sessionstart`,B),un.removeEventListener(`sessionend`,_n),vn.stop()};function dn(e){e.preventDefault(),wt(`WebGLRenderer: Context Lost.`),ne=!0}function fn(){wt(`WebGLRenderer: Context Restored.`),ne=!1;let e=dt.autoReset,t=Et.enabled,n=Et.autoUpdate,r=Et.needsUpdate,i=Et.type;ln(),dt.autoReset=e,Et.enabled=t,Et.autoUpdate=n,Et.needsUpdate=r,Et.type=i}function pn(e){z(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mn(e){let t=e.target;t.removeEventListener(`dispose`,mn),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){yt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&yt.releaseShaderCache(e)})(e),L.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=at);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=nr(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=gt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;sn.setup(i,r,s,n,c);let h,g=rn;if(c!==null&&(h=ht.get(c),(g=an).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*st()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*st()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(lt.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ht.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function hn(e,t,n,r){re!==null&&e.isNodeMaterial&&re.setObject(r,e),et===!0&&Tt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tn(e,t,r),e.side=0,e.needsUpdate=!0,Tn(e,t,r),e.side=2):Tn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),re!==null&&re.renderStart(e,t,n),j=Ct.get(n),j.init(t),N.push(j),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(j.pushLight(e),e.castShadow&&j.pushShadow(e))}),j.setupLights(),re!==null&&re.updateLights(j.state.lightsArray),tt=this.localClippingEnabled,(et=Tt.init(this.clippingPlanes,tt))===!0&&Tt.setGlobalState(this.clippingPlanes,t),re!==null&&Et.render(j.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hn(o,n,t,e),r.add(o)}else hn(i,n,t,e),r.add(i)}}),j=N.pop(),re!==null&&re.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}lt.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let gn=null;function B(){vn.stop()}function _n(){vn.start()}let vn=new Em;vn.setAnimationLoop(function(e){gn&&gn(e)}),typeof self<`u`&&vn.setContext(self),this.setAnimationLoop=function(e){gn=e,un.setAnimationLoop(e),e===null?vn.stop():vn.start()},un.addEventListener(`sessionstart`,B),un.addEventListener(`sessionend`,_n),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){z(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;re!==null&&re.renderStart(e,t);let n=un.enabled===!0&&un.isPresenting===!0,r=te!==null&&(le===null||n)&&te.begin(P,le);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),un.enabled===!0&&un.isPresenting===!0&&(te===null||te.isCompositing()===!1)&&(un.cameraAutoUpdate===!0&&un.updateCamera(t),t=un.getCamera()),e.isScene===!0&&e.onBeforeRender(P,e,t,le),j=Ct.get(e,N.length),j.init(t),j.state.textureUnits=pt.getTextureUnits(),N.push(j),nt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ee.setFromArrayCamera(t):Te.setFromProjectionMatrix(nt,vt,t.reversedDepth),tt=this.localClippingEnabled,et=Tt.init(this.clippingPlanes,tt),k=xt.get(e,M.length),k.init(),M.push(k),this.info.render.frame++,un.enabled===!0&&un.isPresenting===!0){let e=P.xr.getDepthSensingMesh();e!==null&&yn(e,t,-1/0,P.sortObjects)}yn(e,t,0,P.sortObjects),k.finish(),re!==null&&re.updateLights(j.state.lightsArray),P.sortObjects===!0&&k.sort(be,xe),(ot=un.enabled===!1||un.isPresenting===!1||un.hasDepthSensing()===!1)&&tn.addToRenderList(k,e),this.info.autoReset===!0&&this.info.reset(),et===!0&&Tt.beginShadows();let i=j.state.shadowsArray;if(Et.render(i,e,t),et===!0&&Tt.endShadows(),(r&&te.hasRenderPass())===!1){let n=k.opaque,r=k.transmissive;if(j.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)bn(n,r,e,i[t]);ot&&tn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];H(k,e,n,n.viewport)}}else r.length>0&&bn(n,r,e,t),ot&&tn.render(e),H(k,e,t)}le!==null&&ce===0&&(pt.updateMultisampleRenderTarget(le),pt.updateRenderTargetMipmap(le)),r&&te.end(P),e.isScene===!0&&e.onAfterRender(P,e,t),sn.resetDefaultState(),ue=-1,de=null,N.pop(),N.length>0?(j=N[N.length-1],pt.setTextureUnits(j.state.textureUnits),et===!0&&Tt.setGlobalState(P.clippingPlanes,j.state.camera)):j=null,M.pop(),k=M.length>0?M[M.length-1]:null,re!==null&&re.renderEnd()};function yn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)j.pushLight(e),e.castShadow&&j.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ee:Te;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&it.setFromMatrixPosition(e.matrixWorld).applyMatrix4(nt);let i=_t.update(e),a=e.material;a.visible&&k.push(e,i,a,n,it.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ee:Te;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=_t.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),it.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),it.copy(e.boundingSphere.center)),it.applyMatrix4(e.matrixWorld).applyMatrix4(nt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&k.push(e,i,c,n,it.z,s,t)}}else a.visible&&k.push(e,i,a,n,it.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yn(i[e],t,n,r)}function H(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;j.setupLightsView(n),et===!0&&Tt.setGlobalState(P.clippingPlanes,n),r&&I.viewport(fe.copy(r)),i.length>0&&xn(i,t,n),a.length>0&&xn(a,t,n),o.length>0&&xn(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function bn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(j.state.transmissionRenderTarget[r.id]===void 0){let e=lt.has(`EXT_color_buffer_half_float`)||lt.has(`EXT_color_buffer_float`);j.state.transmissionRenderTarget[r.id]=new lr(1,1,{generateMipmaps:!0,type:e?g:l,minFilter:c,samples:Math.max(4,ut.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Cn.workingColorSpace})}let a=j.state.transmissionRenderTarget[r.id],o=r.viewport||fe;a.setSize(o.z*P.transmissionResolutionScale,o.w*P.transmissionResolutionScale);let s=P.getRenderTarget(),u=P.getActiveCubeFace(),d=P.getActiveMipmapLevel();P.setRenderTarget(a),P.getClearColor(he),(ge=P.getClearAlpha())<1&&P.setClearColor(0xffffff,.5),P.clear(),ot&&tn.render(n);let f=P.toneMapping;P.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),j.setupLightsView(r),et===!0&&Tt.setGlobalState(P.clippingPlanes,r),xn(e,n,r),pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a),lt.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Sn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(pt.updateMultisampleRenderTarget(a),pt.updateRenderTargetMipmap(a))}P.setRenderTarget(s,u,d),P.setClearColor(he,ge),p!==void 0&&(r.viewport=p),P.toneMapping=f}function xn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Sn(o,t,n,s,l,c)}}function Sn(e,t,n,r,i,a){re!==null&&i.isNodeMaterial&&re.setObject(e,i),e.onBeforeRender(P,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(P,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=2):P.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(P,t,n,r,i,a)}function wn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tn(e,t,n){t.isScene!==!0&&(t=at);let r=L.get(e),i=j.state.lights,a=j.state.shadowsArray,o=i.state.version,s=yt.getParameters(e,i.state,a,t,n,j.state.lightProbeGridArray),c=yt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=mt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return tr(e,s),d}else s.uniforms=yt.getUniforms(e),re!==null&&e.isNodeMaterial&&re.build(e,n,s),e.onBeforeCompile(s,P),d=yt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Tt.uniform),tr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wn(j.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function En(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function er(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=w1.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function tr(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function nr(e,t,n,r,i){t.isScene!==!0&&(t=at),pt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=le===null?P.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:Cn.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=mt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(h=P.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),y=j.state.lights;if(et===!0&&(tt===!0||e!==de)){let t=e===de&&r.id===ue;Tt.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Tt.numPlanes||v.numIntersection!==Tt.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wn(j.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?En(r,t,i,s,h):Tn(r,t,i),re&&r.isNodeMaterial&&re.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),O=v.uniforms;if(I.useProgram(S.program)&&(T=w=C=!0),r.id!==ue&&(ue=r.id,w=!0),C||de!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(F,`projectionMatrix`,e.projectionMatrix),E.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(F,rt.setFromMatrixPosition(e.matrixWorld)),ut.logarithmicDepthBuffer&&E.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),de!==e&&(de=e,T=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(F,`sunShadowMap`,y.state.sunShadowMap,pt),y.state.directionalShadowMap.length>0&&E.setValue(F,`directionalShadowMap`,y.state.directionalShadowMap,pt),y.state.spotShadowMap.length>0&&E.setValue(F,`spotShadowMap`,y.state.spotShadowMap,pt),y.state.pointShadowMap.length>0&&E.setValue(F,`pointShadowMap`,y.state.pointShadowMap,pt)),i.isSkinnedMesh){E.setOptional(F,i,`bindMatrix`),E.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(F,`boneTexture`,e.boneTexture,pt))}i.isBatchedMesh&&(E.setOptional(F,i,`batchingTexture`),E.setValue(F,`batchingTexture`,i._matricesTexture,pt),E.setOptional(F,i,`batchingIdTexture`),E.setValue(F,`batchingIdTexture`,i._indirectTexture,pt),E.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(F,`batchingColorTexture`,i._colorsTexture,pt));let k=n.morphAttributes;if((k.position!==void 0||k.normal!==void 0||k.color!==void 0)&&nn.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(O.envMapIntensity.value=t.environmentIntensity),O.dfgLUT!==void 0&&(O.dfgLUT.value=oy()),w){if(E.setValue(F,`toneMappingExposure`,P.toneMappingExposure),v.needsLights&&rr(O,T),a&&r.fog===!0&&bt.refreshFogUniforms(O,a),bt.refreshMaterialUniforms(O,r,ye,ve,j.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=D,t=0;for(let n of j.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;O.probesSH.value=e.textures,O.probesMin.value=e.min,O.probesMax.value=e.max,O.probesResolution.value=e.resolution,O.probesIntensity.value=e.intensity}w1.upload(F,er(v),O,pt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(w1.upload(F,er(v),O,pt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(F,`center`,i.center),E.setValue(F,`modelViewMatrix`,i.modelViewMatrix),E.setValue(F,`normalMatrix`,i.normalMatrix),E.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];cn.update(n,S),cn.bind(n,S)}}return S}function rr(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return ce},this.getRenderTarget=function(){return le},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){le=e,se=t,ce=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,I.viewport(fe),I.scissor(pe),I.setScissorTest(me),ue=-1;return}if(o.__webglFramebuffer===void 0)pt.setupRenderTarget(e);else if(o.__hasExternalTextures)pt.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);pt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&pt.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else fe.copy(Se).multiplyScalar(ye).round(),pe.copy(Ce).multiplyScalar(ye).round(),me=we;if(n!==0&&(r=ie),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(fe),I.scissor(pe),I.setScissorTest(me),i){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=L.get(e.textures[t]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function ir(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=ut.textureFormatReadable(e.format),t.__typeReadable=ut.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=ir(o);if(u.__formatReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){z(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,on.convert(c),on.convert(l),a)}finally{I.bindFramebuffer(F.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let f=ir(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,on.convert(u),on.convert(d),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),I.bindFramebuffer(F.READ_FRAMEBUFFER,o);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await en(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(p),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;pt.setTexture2D(e,0),I.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=on.convert(t.format),_=on.convert(t.type),v;t.isData3DTexture?(pt.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(pt.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(pt.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,ae),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,oe);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&pt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?pt.setTextureCube(e,0):e.isData3DTexture?pt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?pt.setTexture2DArray(e,0):pt.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){se=0,ce=0,le=null,I.reset(),sn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return vt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Cn._getDrawingBufferColorSpace(e),t.unpackColorSpace=Cn._getUnpackColorSpace()}},cy={lat:55.7558,lon:37.6173},ly=1024,uy={eyeHeight:1.68,thirdEyeHeight:2.25,radius:.48,maxSpeed:7.6,sprintSpeed:11.2,acceleration:3.5,braking:8.5,drag:.018,rolling:.16,turnRate:1.9},dy={ink:`#10241d`,cream:`#f6efdc`,gold:`#f3cf6b`,skyTop:`#4d86b9`,skyHorizon:`#f0d5ac`,fog:`#cfdad9`,sun:`#ffe1a3`,river:`#3f7387`,foliage:`#5c7e47`},fy=`© OpenStreetMap contributors · ODbL · SRTM/NASA`,py=6371008.8,my=Math.PI/180,hy=py*my,gy=py*my*Math.cos(cy.lat*my);function _y(e,t){return[(t-cy.lon)*gy,-(e-cy.lat)*hy]}function vy(e,t){return{lat:cy.lat-t/hy,lon:cy.lon+e/gy}}function yy(e,t){return[Math.floor(e/ly),Math.floor(t/ly)]}function by(e,t,n,r){let i=(n-e)*my,a=(r-t)*my,o=Math.sin(i/2)**2+Math.cos(e*my)*Math.cos(n*my)*Math.sin(a/2)**2;return 2*py*Math.asin(Math.sqrt(o))}var xy=[{id:`st-basil`,kind:`saintBasil`,ru:`Собор Василия Блаженного`,en:`Saint Basil's Cathedral`,lat:55.75247,lon:37.62316,heading:0,seed:1,blurb:`Пряничные купола и шатёр над Красной площадью, 1561 год.`,era:`1555–1561`},{id:`kremlin`,kind:`kremlin`,ru:`Московский Кремль`,en:`Moscow Kremlin`,lat:55.75162,lon:37.61812,heading:0,seed:2,blurb:`Красные стены, башни и соборы на Боровицком холме.`,era:`XV–XIX века`},{id:`gum`,kind:`gum`,ru:`ГУМ`,en:`GUM`,lat:55.7547,lon:37.62144,heading:-Math.PI/2,seed:3,blurb:`Главный универсальный магазин с длинной стеклянной галереей.`,era:`1893`},{id:`history-museum`,kind:`historicalMuseum`,ru:`Исторический музей`,en:`State Historical Museum`,lat:55.75532,lon:37.61788,heading:Math.PI,seed:4,blurb:`Псевдорусский дворец у северного въезда на Красную площадь.`,era:`1883`},{id:`christ-saviour`,kind:`christSaviour`,ru:`Храм Христа Спасителя`,en:`Cathedral of Christ the Saviour`,lat:55.74452,lon:37.60551,heading:0,seed:5,blurb:`Белый собор и золотой купол над Москвой-рекой.`,era:`1997`},{id:`bolshoi`,kind:`bolshoi`,ru:`Большой театр`,en:`Bolshoi Theatre`,lat:55.76013,lon:37.61861,heading:0,seed:6,blurb:`Колоннада, квадрига Аполлона и Театральная площадь.`,era:`1825`},{id:`msu`,kind:`msu`,ru:`Главное здание МГУ`,en:`Moscow State University`,lat:55.70306,lon:37.53056,heading:0,seed:7,blurb:`Сталинская высотка на Воробьёвых горах со шпилем в небо.`,era:`1953`},{id:`moscow-city`,kind:`moscowCity`,ru:`Москва-Сити`,en:`Moscow City`,lat:55.7495,lon:37.53899,heading:0,seed:8,blurb:`Стеклянный деловой кластер на Пресненской набережной.`,era:`2000–наши дни`},{id:`vdnkh`,kind:`vdnkh`,ru:`ВДНХ, главный вход`,en:`VDNKh Main Entrance`,lat:55.826276,lon:37.637609,heading:0,seed:9,blurb:`Триумфальная арка и сталинские павильоны Выставки достижений.`,era:`1939`},{id:`ostankino`,kind:`ostankino`,ru:`Останкинская башня`,en:`Ostankino Tower`,lat:55.81972,lon:37.61167,heading:0,seed:10,blurb:`540-метровая телебашня — самый высокий силуэт города.`,era:`1967`},{id:`luzhniki`,kind:`luzhniki`,ru:`Большая спортивная арена «Лужники»`,en:`Luzhniki Stadium`,lat:55.71574,lon:37.55377,heading:0,seed:11,blurb:`Овальная арена и белое кольцо трибун в излучине реки.`,era:`1956`},{id:`seven-ukraina`,kind:`sevenSisters`,ru:`Гостиница «Украина»`,en:`Hotel Ukraina`,lat:55.75164,lon:37.56615,heading:0,seed:21,scale:.95,blurb:`Одна из семи сталинских высоток, на Кутузовском проспекте.`,era:`1957`},{id:`seven-kotelnicheskaya`,kind:`sevenSisters`,ru:`Котельническая набережная, 1/15`,en:`Kotelnicheskaya Embankment Building`,lat:55.74722,lon:37.64278,heading:0,seed:22,scale:.92,blurb:`Жилая высотка у стрелки Москвы-реки и Яузы.`,era:`1952`},{id:`seven-kudrinskaya`,kind:`sevenSisters`,ru:`Кудринская площадь, 1`,en:`Kudrinskaya Square Building`,lat:55.75889,lon:37.58056,heading:0,seed:23,scale:.86,blurb:`Жилая высотка на Садовом кольце.`,era:`1954`},{id:`seven-leningradskaya`,kind:`sevenSisters`,ru:`Гостиница «Ленинградская»`,en:`Hotel Leningradskaya`,lat:55.77389,lon:37.65111,heading:0,seed:24,scale:.84,blurb:`Высотка на Комсомольской площади.`,era:`1954`},{id:`seven-mid`,kind:`sevenSisters`,ru:`Здание МИД России`,en:`Ministry of Foreign Affairs`,lat:55.74583,lon:37.58417,heading:0,seed:25,scale:.95,blurb:`Дом-высотка со шпилем на Смоленской-Сенной площади.`,era:`1953`},{id:`seven-redgates`,kind:`sevenSisters`,ru:`Высотка на Красных Воротах`,en:`Red Gates Building`,lat:55.769393,lon:37.649534,heading:0,seed:26,scale:.86,blurb:`Административное здание у станции метро «Красные Ворота».`,era:`1952`}],Sy=[{id:`red-square`,ru:`Красная площадь`,en:`Red Square`,lat:55.75373,lon:37.62076,heading:140,blurb:`Сердце Москвы: Кремль слева, ГУМ справа, собор впереди.`},{id:`zaryadye`,ru:`Зарядье`,en:`Zaryadye Park`,lat:55.75121,lon:37.62895,heading:260,blurb:`Парк с парящим мостом и видом на Кремль.`},{id:`bolshoi`,ru:`Театральная площадь`,en:`Theatre Square`,lat:55.76013,lon:37.61861,heading:170,blurb:`Большой театр и фонтан у колоннады.`},{id:`christ-saviour`,ru:`Храм Христа Спасителя`,en:`Christ the Saviour`,lat:55.74455,lon:37.60551,heading:20,blurb:`Патриарший мост, белые стены и золотой купол.`},{id:`arbat`,ru:`Арбат`,en:`Arbat`,lat:55.7494,lon:37.5939,heading:60,blurb:`Пешеходная улица со старыми домами и фонарями.`},{id:`patriarch`,ru:`Патриаршие пруды`,en:`Patriarch's Ponds`,lat:55.76435,lon:37.59187,heading:120,blurb:`Тихий пруд в центре города.`},{id:`gorky`,ru:`Парк Горького`,en:`Gorky Park`,lat:55.7292,lon:37.6008,heading:300,blurb:`Набережная, липы и простор для велосипеда.`},{id:`luzhniki`,ru:`Лужники`,en:`Luzhniki`,lat:55.71574,lon:37.55377,heading:20,blurb:`Стадион в петле Москвы-реки.`},{id:`moscow-city`,ru:`Москва-Сити`,en:`Moscow City`,lat:55.7495,lon:37.53899,heading:20,blurb:`Небоскрёбы над набережной.`},{id:`msu`,ru:`МГУ`,en:`Moscow State University`,lat:55.70306,lon:37.53056,heading:20,blurb:`Главное здание и смотровая площадка над Москвой.`},{id:`vdnkh`,ru:`ВДНХ`,en:`VDNKh`,lat:55.82628,lon:37.63761,heading:0,blurb:`Главная арка, аллеи и фонтаны.`},{id:`ostankino`,ru:`Останкино`,en:`Ostankino`,lat:55.81972,lon:37.61167,heading:180,blurb:`Телебашня и Останкинский парк.`},{id:`sokolniki`,ru:`Сокольники`,en:`Sokolniki Park`,lat:55.7957,lon:37.6753,heading:270,blurb:`Большой лесной парк в восточной части города.`}],Cy=[{lat:55.75247,lon:37.62316,r:62},{lat:55.7547,lon:37.62144,r:155},{lat:55.75532,lon:37.61788,r:88},{lat:55.74452,lon:37.60551,r:90},{lat:55.76013,lon:37.61861,r:85},{lat:55.70306,lon:37.53056,r:210},{lat:55.7495,lon:37.53899,r:270},{lat:55.826276,lon:37.637609,r:95},{lat:55.81972,lon:37.61167,r:55},{lat:55.71574,lon:37.55377,r:195},{lat:55.75164,lon:37.56615,r:90},{lat:55.74722,lon:37.64278,r:90},{lat:55.75889,lon:37.58056,r:85},{lat:55.77389,lon:37.65111,r:85},{lat:55.74583,lon:37.58417,r:90},{lat:55.769393,lon:37.649534,r:85}],wy=[[55.748027,37.613601],[55.748904,37.612378],[55.75252,37.614288],[55.755205,37.616485],[55.752591,37.621603],[55.749727,37.623267],[55.748027,37.613601]],Ty=Cy.map(e=>{let[t,n]=_y(e.lat,e.lon);return{x:t,z:n,r:e.r}}),Ey=wy.map(([e,t])=>_y(e,t));function e2(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i][0],s=n[i][1],c=n[a][0],l=n[a][1];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}function t2(e,t){for(let n of Ty){let r=e-n.x,i=t-n.z;if(r*r+i*i<n.r*n.r)return!0}return e2(e,t,Ey)}var n2=class{width;height;minX;maxX;minZ;maxZ;heights;source;constructor(e){this.width=e.width,this.height=e.height,this.minX=e.minX,this.maxX=e.maxX,this.minZ=e.minZ,this.maxZ=e.maxZ,this.heights=new Float32Array(e.heights),this.source=e.source||`SRTM`}heightAt(e,t){let n=Math.min(this.width-1.001,Math.max(0,(e-this.minX)/(this.maxX-this.minX)*(this.width-1))),r=Math.min(this.height-1.001,Math.max(0,(t-this.minZ)/(this.maxZ-this.minZ)*(this.height-1))),i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=this.heights[a*this.width+i],l=this.heights[a*this.width+i+1],u=this.heights[(a+1)*this.width+i],d=this.heights[(a+1)*this.width+i+1];return(c+(l-c)*o)*(1-s)+(u+(d-u)*o)*s}slopeAt(e,t,n,r){return(this.heightAt(e+n*6,t+r*6)-this.heightAt(e-n*6,t-r*6))/12}};async function r2(e=`/world/terrain.json`){let t=await fetch(e);if(!t.ok)throw Error(`Terrain load failed: `+t.status);let n=await t.json();if(n.v!==1||!Array.isArray(n.heights))throw Error(`Unsupported terrain format`);return new n2(n)}var i2=64,a2=16;function o2(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i][0],s=n[i][1],c=n[a][0],l=n[a][1];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}function s2(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s;if(c<1e-9)return Math.hypot(e-n,t-r);let l=((e-n)*o+(t-r)*s)/c;return l=Math.max(0,Math.min(1,l)),Math.hypot(e-(n+o*l),t-(r+s*l))}function c2(e,t,n,r){if(o2(e,t,r))return!0;for(let i=0,a=r.length-1;i<r.length;a=i++)if(s2(e,t,r[a][0],r[a][1],r[i][0],r[i][1])<n)return!0;return!1}var l2=class{tiles=new Map;extraPolys=[Ey];extraBoxes=Ey.reduce((e,t)=>[Math.min(e[0],t[0]),Math.min(e[1],t[1]),Math.max(e[2],t[0]),Math.max(e[3],t[1])],[1/0,1/0,-1/0,-1/0]);addTile(e,t,n){let r=t+`_`+n,i=this.tiles.get(r);if(i)return i;let a=t*ly,o=n*ly,s=Array.from({length:256},()=>[]),c=[];for(let t of e.buildings){if(!t.p||t.p.length<3)continue;let e=1/0,n=1/0,r=-1/0,i=-1/0;for(let s of t.p){let t=s[0]+a,c=s[1]+o;t<e&&(e=t),t>r&&(r=t),c<n&&(n=c),c>i&&(i=c)}let l=c.length;c.push({p:t.p.map(e=>[e[0]+a,e[1]+o]),minX:e,minZ:n,maxX:r,maxZ:i});let u=Math.max(0,Math.floor((e-a)/i2)),d=Math.min(15,Math.floor((r-a)/i2)),f=Math.max(0,Math.floor((n-o)/i2)),p=Math.min(15,Math.floor((i-o)/i2));for(let e=f;e<=p;e++)for(let t=u;t<=d;t++)s[e*a2+t].push(l)}let l=e.water.map(e=>({o:e.o.map(e=>[e[0]+a,e[1]+o]),h:e.h})),u=l.map(e=>{let t=[1/0,1/0,-1/0,-1/0];for(let n of e.o)n[0]<t[0]&&(t[0]=n[0]),n[1]<t[1]&&(t[1]=n[1]),n[0]>t[2]&&(t[2]=n[0]),n[1]>t[3]&&(t[3]=n[1]);return t}),d=[];for(let t of e.roads){if(!t.b)continue;let e=Math.max(2,t.w||4);for(let n=0;n<t.p.length-1;n++)d.push({ax:t.p[n][0]+a,az:t.p[n][1]+o,bx:t.p[n+1][0]+a,bz:t.p[n+1][1]+o,w:e})}let f={key:r,tx:t,tz:n,ox:a,oz:o,buildings:c,grid:s,water:l,waterBoxes:u,bridges:d};return this.tiles.set(r,f),f}removeTile(e,t){this.tiles.delete(e+`_`+t)}tileAt(e,t){return this.tiles.get(Math.floor(e/ly)+`_`+Math.floor(t/ly))}isInsideBuilding(e,t,n=.45){if(e>=this.extraBoxes[0]-n&&e<=this.extraBoxes[2]+n&&t>=this.extraBoxes[1]-n&&t<=this.extraBoxes[3]+n){for(let r of this.extraPolys)if(c2(e,t,n,r))return!0}let r=Math.floor((e-n)/ly),i=Math.floor((e+n)/ly),a=Math.floor((t-n)/ly),o=Math.floor((t+n)/ly);for(let s=r;s<=i;s++)for(let r=a;r<=o;r++){let i=this.tiles.get(s+`_`+r);if(!i)continue;let a=new Set,o=Math.max(0,Math.floor((e-n-i.ox)/i2)),c=Math.min(15,Math.floor((e+n-i.ox)/i2)),l=Math.max(0,Math.floor((t-n-i.oz)/i2)),u=Math.min(15,Math.floor((t+n-i.oz)/i2));for(let r=l;r<=u;r++)for(let s=o;s<=c;s++){let o=i.grid[r*a2+s];if(o)for(let r of o){if(a.has(r))continue;a.add(r);let o=i.buildings[r];if(!(e+n<o.minX||e-n>o.maxX||t+n<o.minZ||t-n>o.maxZ)&&c2(e,t,n,o.p))return!0}}}return!1}isWaterAt(e,t,n=0){let r=Math.floor(e/ly),i=Math.floor(t/ly),a=[];for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=this.tiles.get(r+e+`_`+(i+t));n&&a.push(n)}for(let r of a)for(let i=0;i<r.water.length;i++){let a=r.water[i],o=r.waterBoxes[i];if(!(e+n<o[0]||e-n>o[2]||t+n<o[1]||t-n>o[3])&&(n>0?c2(e,t,n,a.o):o2(e,t,a.o))){let r=!1;for(let i of a.h||[])if(n>0?c2(e,t,n,i):o2(e,t,i)){r=!0;break}if(!r)return!0}}return!1}isOnBridge(e,t){for(let n of this.tiles.values())if(!(Math.abs(n.ox-e)>2048||Math.abs(n.oz-t)>2048)){for(let r of n.bridges)if(!(e<Math.min(r.ax,r.bx)-r.w*2||e>Math.max(r.ax,r.bx)+r.w*2||t<Math.min(r.az,r.bz)-r.w*2||t>Math.max(r.az,r.bz)+r.w*2)&&s2(e,t,r.ax,r.az,r.bx,r.bz)<=r.w/2+1.4)return!0}return!1}isBlocked(e,t,n=.45){return!!(this.isInsideBuilding(e,t,n)||this.isWaterAt(e,t,n)&&!this.isOnBridge(e,t))}slide(e,t,n,r,i=.45){let a=e+n,o=t+r;return this.isBlocked(a,o,i)?this.isBlocked(a,t,i)?this.isBlocked(e,o,i)?{x:e,z:t,hit:!0}:{x:e,z:o,hit:!0}:{x:a,z:t,hit:!0}:{x:a,z:o,hit:!1}}findNearestFree(e,t,n=120,r=.55){if(!this.isBlocked(e,t,r))return[e,t];let i=2.5;for(let a=i;a<=n;a+=i){let n=a*1.7%(Math.PI*2/20);for(let i=0;i<20;i++){let o=n+i*Math.PI*2/20,s=e+Math.cos(o)*a,c=t+Math.sin(o)*a;if(!this.isBlocked(s,c,r))return[s,c]}}return null}};function u2(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new So;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=d2(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=d2(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function d2(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?h:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new io(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);var f2=[[`#d7b88a`,`#d9c4a0`,`#c89b7e`,`#b98f6d`,`#e0d1b8`,`#c7a59b`,`#b5bbb4`,`#d6a879`,`#e4c497`,`#b89474`],[`#c9b89c`,`#b7a68c`,`#d2c4a9`,`#a99c86`,`#c5b397`,`#ddd0bb`],[`#b2b1ab`,`#a5aaa9`,`#c0b8a7`,`#9fa2a0`,`#bcb3a4`,`#aeb6b5`,`#c7c2b4`],[`#b3bfc8`,`#a4b5c2`,`#c5cccb`,`#97adba`,`#cfcfc8`,`#a8a6a0`,`#b7c6cb`],[`#9b6554`,`#8d6f5a`,`#a17f63`,`#7f776d`,`#987d6a`,`#8b8277`],[`#d0c3a7`,`#c6b490`,`#bbc1bc`,`#dacfbb`,`#bda888`,`#d8d0be`],[`#f1e9d5`,`#ece1c9`,`#f2e9d8`,`#decfb4`],[`#6f97b0`,`#7ea6bd`,`#5d8ba9`,`#88abbe`,`#6e9bb3`,`#90adba`]].map(e=>e.map(e=>{let t=new U(e);return[t.r,t.g,t.b]}));function p2(e,t,n){let r=e*374761393+t*668265263+n*0x7fffffff|0;return((r=Math.imul(r^r>>>13,0x4bf19f61))^r>>>16)>>>0}function m2(e=256){let t=document.createElement(`canvas`);t.width=e,t.height=e;let n=t.getContext(`2d`);if(!n)throw Error(`2D canvas unavailable`);return n}function h2(t){let n=m2(256);n.fillStyle=`#efede7`,n.fillRect(0,0,256,256);let r=(e,t,r,i,a=!1)=>{n.beginPath(),a?(n.moveTo(e,t+i),n.lineTo(e,t+r/2),n.arc(e+r/2,t+r/2,r/2,Math.PI,0),n.lineTo(e+r,t+i),n.closePath()):n.rect(e,t,r,i),n.fillStyle=`#45535b`,n.fill(),n.strokeStyle=`rgba(247,244,236,.86)`,n.lineWidth=4,n.stroke(),n.beginPath(),n.moveTo(e+r/2,t+(a?r/2:0)),n.lineTo(e+r/2,t+i),n.strokeStyle=`rgba(235,233,223,.7)`,n.lineWidth=2,n.stroke(),n.fillStyle=`rgba(255,255,255,.15)`,n.fillRect(e+4,t+(a?22:4),Math.max(2,r/2-6),Math.max(2,i*.32)),n.fillStyle=`rgba(20,26,26,.35)`,n.fillRect(e-3,t+i,r+6,3)};if(t===0)for(let e=0;e<4;e++){n.fillStyle=`rgba(255,255,255,.33)`,n.fillRect(0,e*64+57,256,3),n.fillStyle=`rgba(30,33,31,.15)`,n.fillRect(0,e*64+60,256,2);for(let t=0;t<4;t++)r(t*64+17,e*64+9,30,44);n.fillStyle=`rgba(255,255,255,.25)`,n.fillRect(0,e*64+6,256,2)}else if(t===1)for(let e=0;e<4;e++){n.fillStyle=`rgba(255,255,255,.28)`,n.fillRect(0,e*64+59,256,5),n.fillStyle=`rgba(40,42,38,.12)`,n.fillRect(0,e*64+64,256,2);for(let t=0;t<4;t++)n.fillStyle=`rgba(255,255,255,.26)`,n.fillRect(t*64,e*64,5,64),r(t*64+15,e*64+7,34,47)}else if(t===2){n.fillStyle=`rgba(34,39,40,.24)`;for(let e=0;e<4;e++)n.fillRect(e*64,0,2,256),n.fillRect(0,e*64,256,2);for(let e=0;e<4;e++)for(let t=0;t<4;t++)r(t*64+12,e*64+8,40,30),(t+e)%2==0&&(n.fillStyle=`rgba(46,58,54,.45)`,n.fillRect(t*64+8,e*64+40,48,11),n.strokeStyle=`rgba(250,248,238,.6)`,n.lineWidth=2,n.strokeRect(t*64+8,e*64+40,48,11))}else if(t===3)for(let e=0;e<4;e++)for(let t=0;t<4;t++){let r=t*64,i=e*64;n.fillStyle=[`#dad9d3`,`#d3d8da`,`#e2ddd2`,`#cfd5d7`][(t+e*2)%4],n.fillRect(r+2,i+2,60,44),n.fillStyle=`rgba(45,64,75,.78)`,n.fillRect(r+6,i+6,52,36),n.fillStyle=`rgba(255,255,255,.2)`,n.fillRect(r+9,i+9,18,16),n.fillStyle=`rgba(50,50,48,.24)`,n.fillRect(r,i+48,64,16)}else if(t===4){n.strokeStyle=`rgba(70,48,40,.22)`,n.lineWidth=1;for(let e=0;e<256;e+=8)n.beginPath(),n.moveTo(0,e),n.lineTo(256,e),n.stroke();n.strokeStyle=`rgba(255,255,255,.12)`;for(let e=0;e<256;e+=16)for(let t=e/16%2*16;t<256;t+=32)n.beginPath(),n.moveTo(t,e),n.lineTo(t,e+8),n.stroke();for(let e=0;e<4;e++)for(let t=0;t<4;t++)n.fillStyle=`#48565b`,n.fillRect(t*64+17,e*64+14,30,26),n.strokeStyle=`rgba(230,224,210,.58)`,n.lineWidth=3,n.strokeRect(t*64+17,e*64+14,30,26),n.fillStyle=`rgba(255,255,255,.11)`,n.fillRect(t*64+20,e*64+17,9,12)}else if(t===5){for(let e=0;e<4;e++)n.fillStyle=`rgba(255,255,255,.4)`,n.fillRect(e*64,0,7,256),n.fillStyle=`rgba(40,40,34,.12)`,n.fillRect(e*64+61,0,3,256);for(let e=0;e<4;e++){n.fillStyle=`rgba(255,255,255,.28)`,n.fillRect(0,e*64+56,256,4);for(let t=0;t<4;t++)r(t*64+17,e*64+8,28,44,!0)}}else if(t===6)for(let e=0;e<4;e++){n.fillStyle=`rgba(255,255,255,.4)`,n.fillRect(0,e*64+58,256,4);for(let t=0;t<4;t++)n.beginPath(),n.moveTo(t*64+22,e*64+52),n.lineTo(t*64+22,e*64+24),n.arc(t*64+32,e*64+24,10,Math.PI,0),n.lineTo(t*64+42,e*64+52),n.closePath(),n.fillStyle=`#425567`,n.fill(),n.strokeStyle=`rgba(255,250,235,.85)`,n.lineWidth=4,n.stroke(),n.beginPath(),n.moveTo(t*64+32,e*64+14),n.lineTo(t*64+32,e*64+52),n.lineWidth=2,n.stroke()}else for(let e=0;e<4;e++)for(let t=0;t<4;t++){let r=t*64,i=e*64;n.fillStyle=`rgba(185,215,232,.68)`,n.fillRect(r+3,i+3,58,58),n.fillStyle=`rgba(240,250,254,.34)`,n.fillRect(r+5,i+5,15,54),n.fillStyle=`rgba(238,244,244,.9)`,n.fillRect(r,i,3,64),n.fillRect(r,i,64,3),n.fillStyle=`rgba(46,63,72,.55)`,n.fillRect(r,i+48,64,15)}let i=new ul(n.canvas);return i.colorSpace=ft,i.wrapS=i.wrapT=e,i.anisotropy=g2,i.needsUpdate=!0,i}var g2=4,_2=new Map;function v2(e){let t=Math.max(0,Math.min(7,e|0)),n=_2.get(t);return n||(n=new Sf({map:h2(t),vertexColors:!0,roughness:t===7?.28:.92,metalness:t===7?.3:0}),t===7&&(n.envMapIntensity=.6),_2.set(t,n)),n}function y2(e){g2=Math.max(1,Math.min(8,Number.isFinite(e)?e:4)),_2.forEach(e=>{e.map&&(e.map.anisotropy=g2,e.map.needsUpdate=!0)})}var b2=null,x2=null;function S2(){if(!x2){let t=m2(128),n=t.createImageData(128,128),r=9;for(let e=0;e<16384;e++){r=Math.imul(r,1664525)+0x3c6ef35f>>>0;let t=198+(r>>>24)%36;n.data[e*4]=t,n.data[e*4+1]=t,n.data[e*4+2]=t-6,n.data[e*4+3]=255}t.putImageData(n,0,0);let i=new ul(t.canvas);i.colorSpace=ft,i.wrapS=i.wrapT=e,i.anisotropy=2,x2=new Cf({color:0xb5ae9c,map:i})}return x2}var C2=null,w2=null,T2=null,E2=null;function e4(){return E2||=new Cf({vertexColors:!0})}var t4=[[.115,.125,.135],[.13,.14,.15],[.145,.155,.165],[.16,.17,.18],[.18,.185,.19],[.21,.21,.21],[.255,.245,.23],[.28,.265,.235],[.43,.39,.33],[.65,.61,.53],[.23,.42,.38],[.54,.49,.4],[.3,.29,.27]],n4=[.63,.58,.5],r4=[[.24,.39,.19],[.17,.32,.16],[.38,.5,.25],[.27,.41,.22],[.33,.43,.29],[.3,.38,.27]],i4={afternoon:{deep:1852759,shallow:5146771,sky:7316425,horizon:0xf0d5ac,sun:0xffe1a3,sunDirection:[-.86,.42,.29],glintStrength:1.35},golden:{deep:2375506,shallow:8097412,sky:7180212,horizon:0xffc079,sun:0xffd08a,sunDirection:[-.94,.18,.3],glintStrength:1.8},night:{deep:465448,shallow:1785682,sky:2901091,horizon:3228509,sun:0xbcd2f4,sunDirection:[.42,.52,-.42],glintStrength:.55}},a4=`

uniform float time;
uniform float waveHeight;
uniform float waveScale;
uniform float flowSpeed;
uniform vec2 waveOrigin;

varying vec3 vWorldPos;

#include <fog_pars_vertex>


float riverHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float riverNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = riverHash21(i);
  float b = riverHash21(i + vec2(1.0, 0.0));
  float c = riverHash21(i + vec2(0.0, 1.0));
  float d = riverHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Slow domain warp: bends otherwise too-regular sine crests into patchy ripples.
// Evaluated in both vertex (displacement) and fragment (normal).
vec2 riverWarp(vec2 p, float t) {
  vec2 a = vec2(
    riverNoise(p * 0.061 + vec2(17.3 + t * 0.018, 4.1)),
    riverNoise(p * 0.061 + vec2(3.7, 9.2 - t * 0.014))
  );
  return (a - 0.5) * 4.6;
}

// Six directional sine trains: x = height (-1..1), yz = gradient d(height)/d(x,z).
// Two long swells, medium chop and fine ripples; analytic, no texture taps.
// footprint = world metres per pixel; each train is filtered when its wavelength
// approaches the pixel size (cheap analytic anti-aliasing for the normal).
vec3 riverWaves(vec2 p, float t, float scale, float footprint) {
  vec3 acc = vec3(0.0);
  vec2 w;
  float a;
  float f;
  float phase;
  float wgt;
  float lod = scale * footprint * 0.35;

  w = vec2(0.94, 0.34); a = 0.45; f = 0.31;
  phase = dot(p, w) * f * scale + t * 0.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.42, 0.91); a = 0.25; f = 0.57;
  phase = dot(p, w) * f * scale + t * 1.35;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.70, -0.71); a = 0.16; f = 1.13;
  phase = dot(p, w) * f * scale + t * 1.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.83, -0.56); a = 0.09; f = 2.32;
  phase = dot(p, w) * f * scale + t * 2.80;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.93, 0.37); a = 0.045; f = 3.70;
  phase = dot(p, w) * f * scale + t * 3.30;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.68, 0.73); a = 0.022; f = 5.90;
  phase = dot(p, w) * f * scale + t * 4.10;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  return acc;
}


void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  float t = time * flowSpeed;

  // Ripple field is evaluated on XZ; moving only Y keeps the polygon foot-
  // print (and therefore tile boundaries) exactly where the mesh put it.
  vec2 wavePos = worldPosition.xz - waveOrigin;
  vec2 warped = wavePos + riverWarp(wavePos, t);
  worldPosition.y += waveHeight * riverWaves(warped, t, waveScale, 0.0).x;

  vWorldPos = worldPosition.xyz;
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}

`,o4=`

uniform float time;
uniform float waveHeight;
uniform float normalStrength;
uniform float waveScale;
uniform float flowSpeed;
uniform float glintStrength;
uniform float specularPower;
uniform vec2 waveOrigin;

uniform vec3 shallowColor;
uniform vec3 deepColor;
uniform vec3 skyColor;
uniform vec3 horizonColor;
uniform vec3 sunColor;
uniform vec3 sunDirection;

varying vec3 vWorldPos;

#include <fog_pars_fragment>


float riverHash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float riverNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = riverHash21(i);
  float b = riverHash21(i + vec2(1.0, 0.0));
  float c = riverHash21(i + vec2(0.0, 1.0));
  float d = riverHash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Slow domain warp: bends otherwise too-regular sine crests into patchy ripples.
// Evaluated in both vertex (displacement) and fragment (normal).
vec2 riverWarp(vec2 p, float t) {
  vec2 a = vec2(
    riverNoise(p * 0.061 + vec2(17.3 + t * 0.018, 4.1)),
    riverNoise(p * 0.061 + vec2(3.7, 9.2 - t * 0.014))
  );
  return (a - 0.5) * 4.6;
}

// Six directional sine trains: x = height (-1..1), yz = gradient d(height)/d(x,z).
// Two long swells, medium chop and fine ripples; analytic, no texture taps.
// footprint = world metres per pixel; each train is filtered when its wavelength
// approaches the pixel size (cheap analytic anti-aliasing for the normal).
vec3 riverWaves(vec2 p, float t, float scale, float footprint) {
  vec3 acc = vec3(0.0);
  vec2 w;
  float a;
  float f;
  float phase;
  float wgt;
  float lod = scale * footprint * 0.35;

  w = vec2(0.94, 0.34); a = 0.45; f = 0.31;
  phase = dot(p, w) * f * scale + t * 0.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.42, 0.91); a = 0.25; f = 0.57;
  phase = dot(p, w) * f * scale + t * 1.35;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.70, -0.71); a = 0.16; f = 1.13;
  phase = dot(p, w) * f * scale + t * 1.90;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.83, -0.56); a = 0.09; f = 2.32;
  phase = dot(p, w) * f * scale + t * 2.80;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(0.93, 0.37); a = 0.045; f = 3.70;
  phase = dot(p, w) * f * scale + t * 3.30;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  w = vec2(-0.68, 0.73); a = 0.022; f = 5.90;
  phase = dot(p, w) * f * scale + t * 4.10;
  wgt = 1.0 / (1.0 + 1.0 * f * f * lod * lod);
  acc.x += a * wgt * sin(phase);
  acc.yz += w * (a * f * scale * wgt * cos(phase));

  return acc;
}


void main() {
  float t = time * flowSpeed;
  vec2 wavePos = vWorldPos.xz - waveOrigin;
  vec2 warped = wavePos + riverWarp(wavePos, t);

  // World metres per pixel (max of both screen directions) drives a simple
  // analytic LOD so small ripples do not shimmer at a distance.
  float footprint = min(max(length(dFdx(vWorldPos.xz)), length(dFdy(vWorldPos.xz))), 8.0);
  vec3 wave = riverWaves(warped, t, waveScale, footprint);

  vec3 toCamera = cameraPosition - vWorldPos;
  float dist = length(toCamera);
  vec3 V = toCamera / max(dist, 0.0001);

  vec2 grad = wave.yz * (waveHeight * normalStrength);
  vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));

  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = 0.02 + 0.98 * pow(1.0 - NdotV, 5.0);

  vec3 R = reflect(-V, N);
  vec3 reflection = mix(horizonColor, skyColor, pow(clamp(R.y, 0.0, 1.0), 0.45));

  float sunDot = max(dot(R, sunDirection), 0.0);
  float sunSpec = pow(sunDot, specularPower) * glintStrength + pow(sunDot, 14.0) * 0.05;

  // Wave crests lean toward the shallow river colour; troughs stay deep teal.
  float crest = clamp(0.5 + wave.x * 0.5, 0.0, 1.0);
  float shallowMix = clamp(0.12 + 0.35 * crest + 0.28 * pow(1.0 - NdotV, 2.0), 0.0, 1.0);
  vec3 body = mix(deepColor, shallowColor, shallowMix);

  vec3 color = mix(body, reflection, fresnel);
  color += sunColor * sunSpec * (0.35 + 0.65 * fresnel);

  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}

`;function s4(){let e=i4.afternoon.sunDirection,t={time:{value:0},shallowColor:{value:new U(i4.afternoon.shallow)},deepColor:{value:new U(i4.afternoon.deep)},skyColor:{value:new U(i4.afternoon.sky)},horizonColor:{value:new U(i4.afternoon.horizon)},sunColor:{value:new U(i4.afternoon.sun)},sunDirection:{value:new V(e[0],e[1],e[2]).normalize()},waveHeight:{value:.1},normalStrength:{value:1.75},waveScale:{value:1},flowSpeed:{value:1},glintStrength:{value:i4.afternoon.glintStrength},specularPower:{value:190},waveOrigin:{value:new B(0,0)},fogColor:{value:new U(0xcfdad9)},fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3}},n=new bf({uniforms:t,vertexShader:a4,fragmentShader:o4,side:2,transparent:!1,depthWrite:!0,fog:!0,toneMapped:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1});n.name=`BikeMoscowWater`;let r=e=>{Number.isFinite(e)&&e>0&&(t.time.value+=e)},i=e=>{let r=i4[e];r&&(n.userData.preset=e,t.shallowColor.value.setHex(r.shallow),t.deepColor.value.setHex(r.deep),t.skyColor.value.setHex(r.sky),t.horizonColor.value.setHex(r.horizon),t.sunColor.value.setHex(r.sun),t.sunDirection.value.set(r.sunDirection[0],r.sunDirection[1],r.sunDirection[2]).normalize(),t.glintStrength.value=r.glintStrength)};return n.userData.uniforms=t,n.userData.tick=r,n.userData.applyPreset=i,n.userData.preset=`afternoon`,n}function c4(e,t){let n=e.userData.applyPreset;typeof n==`function`&&n(t)}var l4=.3,u4=.02,d4=.035,f4=.065,p4=.085;function m4(e){let t=0;for(let n=0,r=e.length-1;n<e.length;r=n++)t+=e[r][0]*e[n][1]-e[n][0]*e[r][1];return t*.5}function h4(e){let t=e.filter((t,n)=>n===0||Math.abs(t[0]-e[n-1][0])+Math.abs(t[1]-e[n-1][1])>.01);return t.length>2&&Math.abs(t[0][0]-t[t.length-1][0])+Math.abs(t[0][1]-t[t.length-1][1])<.02&&t.pop(),t.length<3?[]:m4(t)<0?t.reverse():t}var g4=class{pos=[];norm=[];uv=[];col=[];idx=[];addVertex(e,t,n,r,i,a,o,s,c){let l=this.pos.length/3;return this.pos.push(e,t,n),this.norm.push(r,i,a),this.uv.push(o,s),c&&this.col.push(c[0],c[1],c[2]),l}addTri(e,t,n){this.idx.push(e,t,n)}quad(e,t,n,r){this.idx.push(e,t,n,e,n,r)}empty(){return this.idx.length===0}build(e,t=!0){if(this.empty())return null;let n=new So;n.setAttribute(`position`,new so(this.pos,3)),n.setAttribute(`normal`,new so(this.norm,3)),this.uv.length&&n.setAttribute(`uv`,new so(this.uv,2)),t&&this.col.length&&n.setAttribute(`color`,new so(this.col,3)),n.setIndex(this.idx),n.computeBoundingSphere(),n.computeBoundingBox();let r=new W(n,e);return r.receiveShadow=!0,r.castShadow=!1,r}};function _4(e,t){let n=h4(e);if(n.length<3)return null;let r=[];for(let e of t||[]){let t=h4(e);t.length>=3&&r.push(m4(t)>0?t.reverse():t)}let i=n.map(e=>new B(e[0],e[1])),a=r.map(e=>e.map(e=>new B(e[0],e[1]))),o=[];try{o=Cd.triangulateShape(i,a)}catch{o=[]}if(o.length===0){o=[];for(let e=1;e<n.length-1;e++)o.push([0,e,e+1])}return{pts:n.concat(...r),faces:o}}function v4(e,t,n,r,i,a,o){let s=_4(t.o,t.h);if(!s)return;let c=s.pts.map(e=>n.heightAt(r+e[0],i+e[1])+a);for(let t of s.faces)y4(e,[s.pts[t[0]],s.pts[t[1]],s.pts[t[2]]],[c[t[0]],c[t[1]],c[t[2]]],o)}function y4(e,t,n,r){let i=(t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0])>0?[0,2,1]:[0,1,2],a=t[i[1]][0]-t[i[0]][0],o=t[i[1]][1]-t[i[0]][1],s=n[i[1]]-n[i[0]],c=t[i[2]][0]-t[i[0]][0],l=t[i[2]][1]-t[i[0]][1],u=n[i[2]]-n[i[0]],d=s*l-o*u,f=o*c-a*l,p=a*u-s*c,m=Math.hypot(d,f,p)||1;d/=m,f/=m,p/=m,f<0&&(d=-d,f=-f,p=-p);let h=i.map(i=>e.addVertex(t[i][0],n[i],t[i][1],d,f,p,0,0,r));e.addTri(h[0],h[1],h[2])}function b4(e,t,n,r,i,a,o,s){if(t.length<2||n<=0)return;let c=n/2,l=[],u=[];for(let e=0;e<t.length;e++){let n=t[e],i=t[Math.max(0,e-1)],d=t[Math.min(t.length-1,e+1)],f=d[0]-i[0],p=d[1]-i[1],m=Math.hypot(f,p)||1;f/=m,p/=m;let h=p,g=-f;if(e>0&&e<t.length-1){let r=t[e+1][0]-n[0],i=t[e+1][1]-n[1],a=Math.hypot(r,i)||1,o=i/a,s=-r/a,c=h+o,l=g+s,u=Math.hypot(c,l);if(u>1e-4){c/=u,l/=u;let e=Math.max(.35,c*h+l*g);h=c/e,g=l/e}}let _=a.heightAt(o+n[0],s+n[1])+r;l.push(n[0]-h*c,_,n[1]-g*c),u.push(n[0]+h*c,_,n[1]+g*c)}let d=[];for(let n=0;n<t.length;n++)d.push(e.addVertex(l[n*3],l[n*3+1],l[n*3+2],0,1,0,0,0,i)),d.push(e.addVertex(u[n*3],u[n*3+1],u[n*3+2],0,1,0,0,0,i));for(let n=0;n<t.length-1;n++){let t=d[n*2],r=d[n*2+1],i=d[n*2+2],a=d[n*2+3],o=l[n*3],s=l[n*3+2],c=u[n*3],f=u[n*3+2],p=l[n*3+3],m=l[n*3+5];(c-o)*(m-s)-(f-s)*(p-o)>0?(e.addTri(t,i,r),e.addTri(r,i,a)):(e.addTri(t,r,i),e.addTri(r,a,i))}}function x4(e,t,n,r,i,a,o){let s=o%11*.8;for(let o=0;o<t.length-1;o++){let c=t[o],l=t[o+1],u=l[0]-c[0],d=l[1]-c[1],f=Math.hypot(u,d);if(f<1)continue;let p=u/f,m=d/f,h=s;for(;h+2.8<s+f;)b4(e,[[c[0]+p*h,c[1]+m*h],[c[0]+p*(h+2.8),c[1]+m*(h+2.8)]],.17,n,[1,1,1],r,i,a),h+=7.5;s=(s+f)%7.5}}function S4(e,t,n,r,i,a,o){let s=t-i/2,c=t+i/2,l=r-a/2,u=r+a/2,d=n,f=n+o,p=(t,n,r,i,a)=>{let o=n[0]-t[0],s=n[1]-t[1],c=n[2]-t[2],l=r[0]-t[0],u=r[1]-t[1],d=r[2]-t[2],f=s*d-c*u,p=c*l-o*d,m=o*u-s*l,h=(f*a[0]+p*a[1]+m*a[2]<0?[t,i,r,n]:[t,n,r,i]).map(t=>e.addVertex(t[0],t[1],t[2],a[0],a[1],a[2],0,0,null));e.addTri(h[0],h[1],h[2]),e.addTri(h[0],h[2],h[3])};p([s,d,l],[s,d,u],[c,d,u],[c,d,l],[0,-1,0]),p([s,f,u],[s,f,l],[c,f,l],[c,f,u],[0,1,0]),p([s,d,l],[c,d,l],[c,f,l],[s,f,l],[0,0,-1]),p([c,d,u],[s,d,u],[s,f,u],[c,f,u],[0,0,1]),p([s,d,u],[s,d,l],[s,f,l],[s,f,u],[-1,0,0]),p([c,d,l],[c,d,u],[c,f,u],[c,f,l],[1,0,0])}var C4=null,w4=null;function T4(e,t){let n=e.getAttribute(`position`).count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r[e*3]=t[0],r[e*3+1]=t[1],r[e*3+2]=t[2];return e.setAttribute(`color`,new io(r,3)),e}function E4(e){if(e===0&&C4)return C4;if(e===1&&w4)return w4;let t=new gl(e===1?.12:.19,.26,e===1?4.5:2.8,5);t.translate(0,e===1?2.25:1.4,0),T4(t,[.3,.25,.17]);let n=[];if(e===1)for(let[e,t,r,i]of[[0,5.7,0,1.9],[.7,4.9,.2,1.5],[-.7,5,-.2,1.5]]){let a=new nf(i,0);a.scale(.85,1.35,.85),a.translate(e,t,r),n.push(T4(a,[.47,.6,.3]))}else for(let[e,t,r,i]of[[0,4.9,0,2.35],[1.25,4.3,.4,1.65],[-1.15,4.4,-.4,1.65],[.1,5.9,-.2,1.6]]){let a=new nf(i,0);a.scale(1,.88,1),a.translate(e,t,r),n.push(T4(a,[.3,.44,.22]))}let r=[t,...n].map(e=>e.index?e.toNonIndexed():e),i=u2(r,!1)||r[0];return i.computeVertexNormals(),i.computeBoundingSphere(),e===0?C4=i:w4=i,i}var e3=null;function t3(){return e3||=s4()}function n3(e,t,n,r){let i=n*ly,a=r*ly,o=new hi;o.name=`tile_`+n+`_`+r;let s={buildingsDrawn:0,buildingsReplaced:0,roads:e.roads.length,trees:0,triangles:0},c=new af(ly,ly,16,16);c.rotateX(-Math.PI/2),c.translate(ly/2,0,ly/2);let l=c.getAttribute(`position`),u=c.getAttribute(`uv`);for(let e=0;e<l.count;e++){let n=l.getX(e),r=l.getZ(e);l.setY(e,t.heightAt(i+n,a+r)-l4),u.setXY(e,n/16,r/16)}l.needsUpdate=!0,u.needsUpdate=!0,c.computeVertexNormals(),c.computeBoundingSphere();let d=new W(c,S2());d.receiveShadow=!0,d.name=`ground`,o.add(d);let f=new g4;for(let n=0;n<e.green.length;n++){let r=e.green[n];v4(f,r,t,i,a,u4,r4[(r.k??0)%r4.length])}let p=f.build(w2||=new Cf({vertexColors:!0}),!0);p&&(p.name=`green`,o.add(p));let m=new g4;for(let n of e.water)v4(m,n,t,i,a,.035,null);let h=m.build(t3(),!1);h&&(h.name=`water`,h.renderOrder=1,o.add(h));let g=new g4,_=new g4;e.roads.forEach((e,o)=>{let s=e.p||[];if(s.length<2)return;let c=Math.max(0,Math.min(t4.length-1,e.c|0)),l=Math.max(.7,e.w||3);c<=5&&b4(g,s,l+(c<=4?4.8:2.5),d4,n4,t,i,a),b4(g,s,l,f4,t4[c],t,i,a),c<=4&&l>=6&&x4(_,s,p4,t,i,a,p2(n,r,o))});let v=g.build(C2||=new Cf({vertexColors:!0}),!0);v&&(v.name=`roads`,v.receiveShadow=!0,o.add(v));let y=_.build(T2||=new ec({color:0xf4edda,transparent:!0,opacity:.82,depthWrite:!1,toneMapped:!1}),!1);y&&(y.name=`markings`,o.add(y));let b=Array.from({length:8},()=>new g4),x=new g4;e.buildings.forEach((e,o)=>{let c=h4(e.p||[]);if(c.length<3)return;let l=0,u=0;for(let e of c)l+=e[0],u+=e[1];if(l/=c.length,u/=c.length,t2(i+l,a+u)){s.buildingsReplaced++;return}let d=Math.max(0,Math.min(7,e.s|0)),f=b[d],p=Math.max(3,Math.min(360,e.h||12)),m=t.heightAt(i+l,a+u),h=m-.55,g=m+p,_=function(e,t,n,r){let i=f2[Math.max(0,Math.min(f2.length-1,e|0))];return i[p2(t,n,r)%i.length]}(d,n,r,o),v=p2(n*7+13,r*11+5,o)%1e3/125,y=0;for(let e=0;e<c.length;e++){let t=c[e],n=c[(e+1)%c.length],r=n[0]-t[0],i=n[1]-t[1],a=Math.hypot(r,i);if(a<.05)continue;let o=i/a,s=-r/a,l=Math.max(1,Math.round(p/3))/4,u=l-p/12,d=v+y/12,m=v+(y+a)/12,b=f.addVertex(t[0],h,t[1],o,0,s,d,u,_),x=f.addVertex(n[0],h,n[1],o,0,s,m,u,_),S=f.addVertex(n[0],g,n[1],o,0,s,m,l,_),C=f.addVertex(t[0],g,t[1],o,0,s,d,l,_);f.addTri(b,S,x),f.addTri(b,C,S),y+=a}let S=_4(c,[]);if(S)for(let e of S.faces){let t=[c[e[0]],c[e[1]],c[e[2]]];t[0]&&t[1]&&t[2]&&y4(x,t,[g,g,g],null)}let C=Math.min(...c.map(e=>e[0])),w=Math.max(...c.map(e=>e[0])),T=Math.min(...c.map(e=>e[1])),E=Math.max(...c.map(e=>e[1])),D=w-C,O=E-T,k=Math.abs(m4(c));if(k>420&&p>12&&D>6&&O>6&&k/(D*O)>.55){let e=p2(n+31,r+17,o);if(e&3){let t=Math.min(D*.24,5.5),n=Math.min(O*.24,5.5),r=1.6+(e>>>8)%24/10,i=(C+w)/2,a=(T+E)/2;[[i-t/2,a-n/2],[i+t/2,a-n/2],[i+t/2,a+n/2],[i-t/2,a+n/2]].every(e=>e2(e[0],e[1],c))&&S4(x,i,g,a,t,n,r)}}s.buildingsDrawn++});for(let e=0;e<8;e++){let t=b[e].build(v2(e),!0);t&&(t.name=`walls_`+e,t.castShadow=!0,o.add(t))}let S=x.build(b2||=new Sf({color:5725531,roughness:.96,metalness:0}),!1);S&&(S.name=`roofs`,S.castShadow=!0,S.receiveShadow=!0,o.add(S));let C=e.trees||[];if(C.length){let e=[[],[]];C.forEach((t,i)=>{let a=p2(n,r,i+5e3)&1;e[a].push([t[0],t[1],t[2]||1,i,0])});let c=new mi;for(let l=0;l<2;l++){let u=e[l];if(!u.length)continue;let d=new nl(E4(l),e4(),u.length);d.name=l===0?`trees_linden`:`trees_birch`,d.userData.sharedGeometry=!0,d.instanceMatrix.setUsage(gt),u.forEach((e,o)=>{let s=t.heightAt(i+e[0],a+e[1]);c.position.set(e[0],s,e[1]),c.rotation.set(0,p2(n,r,e[3]+99)%6283/1e3,0),c.scale.setScalar(Math.max(.65,Math.min(1.65,e[2]||1))),c.updateMatrix(),d.setMatrixAt(o,c.matrix);let l=.88+p2(n,r,e[3]+43)%100/100*.24;d.setColorAt(o,new U(l,l,l*.96))}),d.instanceMatrix.needsUpdate=!0,d.instanceColor&&(d.instanceColor.needsUpdate=!0),d.computeBoundingSphere(),d.castShadow=!1,d.receiveShadow=!0,o.add(d),s.trees+=u.length}}return o.updateMatrixWorld(!0),s.triangles=Math.round(r3(o)),o.userData.tileStats=s,{group:o,stats:s}}function r3(e){let t=0;return e.traverse(e=>{let n=e;if(!n.isMesh||!n.geometry)return;let r=n.geometry,i=(r.index?r.index.count:r.getAttribute(`position`)?.count||0)/3;t+=e instanceof nl?i*e.count:i}),t}function i3(e){e.traverse(e=>{let t=e;if(!t.isMesh)return;let n=e;n.isInstancedMesh&&n.dispose(),t.geometry&&!t.userData.sharedGeometry&&t.geometry.dispose()}),e.removeFromParent()}var a3=Math.PI*2,K=Math.PI,o3=Math.SQRT2;function s3(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function c3(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var l3=new Map;function q(e,t,n={}){let r=l3.get(e);return r||(r=new Sf({color:t,roughness:n.roughness??.88,metalness:n.metalness??0,emissive:n.emissive??0,emissiveIntensity:n.emissiveIntensity??0,flatShading:n.flatShading??!1,side:n.side??0}),r.name=`lm_`+e,l3.set(e,r),r)}var J={brick:q(`brick`,9321004,{roughness:.93}),brickDark:q(`brickDark`,7285023,{roughness:.94}),brickLight:q(`brickLight`,0xa94d39,{roughness:.92}),brickRose:q(`brickRose`,0xb45f48,{roughness:.92}),white:q(`white`,0xece5d5,{roughness:.82}),whiteWarm:q(`whiteWarm`,0xe4d9c2,{roughness:.86}),whiteCool:q(`whiteCool`,0xdfe4e1,{roughness:.8}),cream:q(`cream`,0xd3ba8a,{roughness:.86}),creamLight:q(`creamLight`,0xe7d6ad,{roughness:.86}),facadePale:q(`facadePale`,0xe1cfa6,{roughness:.88}),stalin:q(`stalin`,0xc5b08c,{roughness:.87}),stalinLight:q(`stalinLight`,0xdcccaa,{roughness:.85}),ochre:q(`ochre`,0xcda664,{roughness:.86}),ochreLight:q(`ochreLight`,0xe3c284,{roughness:.84}),concrete:q(`concrete`,0xc9cac4,{roughness:.9}),concreteDark:q(`concreteDark`,0x9a9b92,{roughness:.92}),granite:q(`granite`,6247238,{roughness:.9}),gold:q(`gold`,0xd1a33d,{metalness:.55,roughness:.3}),goldLight:q(`goldLight`,0xf0c861,{metalness:.5,roughness:.28}),goldDark:q(`goldDark`,0xa57a2d,{metalness:.5,roughness:.4}),copper:q(`copper`,5079408,{roughness:.62}),roofGreen:q(`roofGreen`,4089171,{roughness:.82}),roofGreenLight:q(`roofGreenLight`,5539443,{roughness:.82}),roofTile:q(`roofTile`,4874834,{roughness:.82}),roofDark:q(`roofDark`,3160124,{roughness:.72}),roofBrown:q(`roofBrown`,5521972,{roughness:.86}),slate:q(`slate`,3949384,{roughness:.8}),glassBlue:q(`glassBlue`,7116982,{metalness:.35,roughness:.25}),glassLight:q(`glassLight`,0x9ebccb,{metalness:.25,roughness:.25}),glassDark:q(`glassDark`,3560555,{metalness:.35,roughness:.25}),glassTeal:q(`glassTeal`,5147800,{metalness:.3,roughness:.25}),glassSilver:q(`glassSilver`,0xb5c7d1,{metalness:.4,roughness:.22}),window:q(`window`,2371899,{metalness:.15,roughness:.4}),windowWarm:q(`windowWarm`,0xcdb37d,{metalness:.1,roughness:.5}),starRed:q(`starRed`,0xa41825,{emissive:6032658,emissiveIntensity:.75,metalness:.2,roughness:.4}),starGold:q(`starGold`,0xe6bc55,{emissive:5913095,emissiveIntensity:.35,metalness:.45,roughness:.35}),bronze:q(`bronze`,6048312,{metalness:.45,roughness:.5}),bronzeLight:q(`bronzeLight`,8350287,{metalness:.4,roughness:.5}),bronzeGreen:q(`bronzeGreen`,5071447,{metalness:.35,roughness:.5}),water:q(`water`,3830411,{metalness:.15,roughness:.15}),waterLight:q(`waterLight`,6201013,{metalness:.1,roughness:.2}),grass:q(`grass`,6127172,{roughness:.95}),grassDark:q(`grassDark`,4547386,{roughness:.95}),grassLight:q(`grassLight`,7639633,{roughness:.95}),leaf:q(`leaf`,5600832,{roughness:.95}),leafDark:q(`leafDark`,4087092,{roughness:.95}),leafLight:q(`leafLight`,8429664,{roughness:.95}),path:q(`path`,0xcdbfa0,{roughness:.95}),plaza:q(`plaza`,0xa3a196,{roughness:.92}),asphalt:q(`asphalt`,5790557,{roughness:.95}),rock:q(`rock`,8421493,{roughness:.95}),seat:q(`seat`,0x9b3e35,{roughness:.85}),seatBlue:q(`seatBlue`,3956344,{roughness:.85}),lamp:q(`lamp`,0xfff0bd,{emissive:0xffdf8a,emissiveIntensity:.9,roughness:.4}),steel:q(`steel`,7370621,{metalness:.5,roughness:.5}),iron:q(`iron`,4145990,{metalness:.4,roughness:.6}),red:q(`red`,0xa83b2c,{roughness:.8}),blue:q(`blue`,3104135,{roughness:.8}),blueLight:q(`blueLight`,5999786,{roughness:.8}),purple:q(`purple`,7032183,{roughness:.8}),green:q(`green`,4025423,{roughness:.8}),teal:q(`teal`,2845298,{roughness:.8}),pink:q(`pink`,0xc87770,{roughness:.8}),dark:q(`dark`,2435372,{roughness:.8})},u3=class{layers=new Map;triangles=0;add(e,t){let n=e.index?e.toNonIndexed():e;n.getAttribute(`normal`)||n.computeVertexNormals();let r=this.layers.get(t);r?r.push(n):this.layers.set(t,[n]),this.triangles+=n.getAttribute(`position`).count/3}finish(e){let t=new hi;t.name=`landmark:`+e;for(let[n,r]of this.layers){let i=u2(r,!1);if(!i)throw Error(`Landmark geometry merge failed: `+e);for(let e of r)e.dispose();let a=new W(i,n);a.name=e+`:`+n.name,a.castShadow=!0,a.receiveShadow=!0,t.add(a)}let n=new fa().setFromObject(t),r=(n.min.x+n.max.x)/2,i=(n.min.z+n.max.z)/2,a=n.min.y;for(let e of t.children){let t=e;t.geometry.translate(-r,-a,-i),t.geometry.computeBoundingBox(),t.geometry.computeBoundingSphere()}return t.userData.height=Math.round((n.max.y-n.min.y)*100)/100,t.userData.footprint=[Math.round((n.max.x-n.min.x)*100)/100,Math.round((n.max.z-n.min.z)*100)/100],t.userData.triangles=Math.round(this.triangles),t}};function Y(e,t,n,r,i,a,o,s,c=0){let l=new ml(n,r,i);c!==0&&l.rotateY(c),l.translate(a,o+r/2,s),e.add(l,t)}function X(e,t,n,r,i,a,o,s,c=12,l=!1){let u=new gl(n,r,i,c,1,l);u.translate(a,o+i/2,s),e.add(u,t)}function d3(e,t,n,r,i,a,o,s=8){X(e,t,0,n,r,i,a,o,s)}function f3(e,t,n,r,i,a,o){let s=new _l(n*o3,r,4,1);s.rotateY(K/4),s.translate(i,a+r/2,o),e.add(s,t)}function Z(e,t,n,r,i,a,o=10,s=6,c=1){let l=new lf(n,o,s);c!==1&&l.scale(1,c,1),l.translate(r,i,a),e.add(l,t)}function p3(e,t,n,r,i,a,o=16,s=6,c=1){let l=new lf(n,o,s,0,a3,0,K/2);c!==1&&l.scale(1,c,1),l.translate(r,i,a),e.add(l,t)}function m3(e,t,n,r,i,a,o,s=32,c=0,l=a3){let u=new of(n,r,s,1,c,l);u.rotateX(-K/2),u.translate(i,a,o),e.add(u,t)}function h3(e,t,n,r,i,a,o=24){let s=new hl(n,o);s.rotateX(-K/2),s.translate(r,i,a),e.add(s,t)}function g3(e,t,n,r,i,a,o,s,c,l=48,u=0,d=a3){let f=new of(n,r,l,1,u,d);f.scale(i,a,1),f.rotateX(-K/2),f.translate(o,s,c),e.add(f,t)}function _3(e,t,n,r,i,a,o,s,c=0){let l=new hu;l.moveTo(-r/2,0),l.lineTo(r/2,0),l.lineTo(0,i),l.closePath();let u=new Ed(l,{depth:n,bevelEnabled:!1,curveSegments:1});u.rotateY(K/2),u.translate(-n/2,0,0),c!==0&&u.rotateY(c),u.translate(a,o,s),e.add(u,t)}function v3(e,t,n,r=5){let i=Math.min(e/2,t),a=new hu;return a.moveTo(-e/2,0),a.lineTo(e/2,0),a.lineTo(e/2,t-i),a.absarc(0,t-i,i,0,K,!1),a.lineTo(-e/2,0),new Ed(a,{depth:n,bevelEnabled:!1,curveSegments:r})}function y3(e,t,n,r,i,a,o,s=0,c=.45,l=5){let u=v3(n,r,c,l);s!==0&&u.rotateY(s),u.translate(i,a,o),e.add(u,t)}function Q(e,t,n,r,i,a,o,s,c=0){let l=Math.sin(c),u=Math.cos(c);y3(e,t,r+.85,i+.72,a,o-.26,s,c,.42),y3(e,n,r,i,a+l*.33,o,s+u*.33,c,.16)}function b3(e,t,n,r,i,a,o,s,c=0){let l=Math.sin(c),u=Math.cos(c);Y(e,t,r+.5,i+.5,.22,a+l*.02,o-.25,s+u*.02,c),Y(e,n,r,i,.18,a+l*.2,o,s+u*.2,c)}function x3(e,t,n,r,i,a=3,o=0){let s=Math.max(.1,a*.075);Y(e,t,s,a,s,n,r,i),Y(e,t,a*.3,s*.8,s,n,r+a*.79,i,o),Y(e,t,a*.52,s*.9,s,n,r+a*.63,i,o);let c=new ml(a*.34,s*.85,s);c.rotateZ(.55),c.rotateY(o),c.translate(n,r+a*.25,i),e.add(c,t)}function S3(e,t,n,r,i,a,o,s,c,l=6){let u=o-r,d=s-i,f=c-a,p=new gl(n,n,Math.sqrt(u*u+d*d+f*f),l,1,!1),m=new _n().setFromUnitVectors(new V(0,1,0),new V(u,d,f).normalize());p.applyQuaternion(m),p.translate((r+o)/2,(i+s)/2,(a+c)/2),e.add(p,t)}var C3=[[0,0],[.42,.012],[.72,.07],[.92,.17],[1.02,.29],[1.04,.4],[.96,.51],[.78,.62],[.55,.72],[.34,.81],[.19,.89],[.09,.95],[.03,.985],[0,1]],w3=C3.length-1;function T3(e,t,n,r){let i=[];for(let a=n;a<=r;a++)i.push(new B(C3[a][0]*e,C3[a][1]*t));return i}function E3(e,t,n,r,i,a,o,s=16){let c=new rf(T3(n,r,0,w3),s);c.translate(i,a,o),e.add(c,t)}function e6(e,t,n,r,i,a,o,s,c=8,l=16){let u=a3/c,d=Math.max(1,Math.round(l/c));for(let l=0;l<c;l++){let c=new rf(T3(r,i,0,w3),d,l*u,u);c.translate(a,o,s),e.add(c,l%2==0?t:n)}}function t6(e,t,n,r,i,a,o,s=4,c=16){for(let l=0;l<s;l++){let u=Math.floor(l*w3/s),d=Math.floor((l+1)*w3/s);if(d<=u)continue;let f=new rf(T3(n,r,u,d),c);f.translate(i,a,o),e.add(f,t[l%t.length])}}function n6(e,t,n,r=1,i=0){X(e,J.roofBrown,.16*r,.24*r,1.7*r,t,0,n,5);let a=i%3==0?J.leaf:i%3==1?J.leafDark:J.leafLight,o=new nf(1.75*r,0);o.scale(1,1.2,1),o.translate(t,2.9*r,n),e.add(o,a);let s=new nf(1.1*r,0);s.translate(t+.5*r,2*r,n-.3*r),e.add(s,i%2==0?J.leafDark:J.leaf)}function r6(e,t,n,r=5,i=!0){X(e,J.iron,.13,.2,r,t,0,n,6),i?Z(e,J.lamp,.42,t,r+.3,n,8,6):Y(e,J.lamp,.7,.28,.5,t,r,n)}function i6(e,t,n,r,i,a,o=.5){let s=new hu;for(let e=0;e<10;e++){let t=K/2+e*K/5,r=e%2==0?n:n*.42;e===0?s.moveTo(Math.cos(t)*r,Math.sin(t)*r):s.lineTo(Math.cos(t)*r,Math.sin(t)*r)}s.closePath();let c=new Ed(s,{depth:o,bevelEnabled:!1,curveSegments:1});c.translate(r,i,a-o/2),e.add(c,t);let l=c.clone();l.translate(-r,-i,-(a-o/2)),l.rotateY(K/2),l.translate(r,i,a),e.add(l,t)}function a6(e){Y(e,J.white,30,1,25,0,0,0),Y(e,J.whiteWarm,12,.55,1.5,0,0,13),Y(e,J.whiteWarm,10.5,.3,1.5,0,0,14.4),Y(e,J.white,30.6,.3,25.6,0,.78,0),Y(e,J.brick,27,7.8,17.5,0,1,0),Y(e,J.brickLight,17.5,7.8,25,0,1,0),Y(e,J.brickDark,27.4,.7,17.9,0,1,0),Y(e,J.brickDark,17.9,.7,25.4,0,1,0),Y(e,J.white,27.8,.35,18.3,0,4.75,0),Y(e,J.white,18.3,.35,25.8,0,4.75,0),Y(e,J.white,27.9,.5,18.4,0,8.35,0),Y(e,J.white,18.4,.5,25.9,0,8.35,0);for(let t of[-1,1])Y(e,J.white,1.1,7.3,1.1,t*13,1.2,8.2),Y(e,J.white,1.1,7.3,1.1,t*13,1.2,-8.2),Y(e,J.white,1.1,7.3,1.1,t*8.5,1.2,12.1),Y(e,J.white,1.1,7.3,1.1,t*8.5,1.2,-12.1);Y(e,J.cream,8.4,4.6,2.9,0,1,14),Y(e,J.white,8.9,.45,3.4,0,5.35,14),f3(e,J.roofGreen,4.6,2.05,0,5.8,14),Z(e,J.gold,.35,0,7.95,14,8,6),x3(e,J.goldLight,0,8.05,14,1.6),Q(e,J.white,J.window,2.7,3.9,0,1.05,15.45);for(let t of[-1,1])X(e,J.white,.32,.36,4.3,t*3.7,1,15.5,8),Q(e,J.white,J.window,1.5,2.8,t*5.7,3,12.5),Q(e,J.white,J.window,1.5,2.8,t*11.2,3.1,8.75);Q(e,J.white,J.window,3.2,5.1,0,1.05,12.5),Q(e,J.white,J.window,1.6,2.8,0,3.1,-12.5);for(let t of[-1,1])Q(e,J.white,J.window,1.5,2.8,t*5.6,3,-12.5),Q(e,J.white,J.window,1.5,2.8,t*13.5,3.1,3.2,t*K/2),Q(e,J.white,J.window,1.5,2.8,t*13.5,3.1,-3.2,t*K/2);let t=[45,135,225,315],n=[0,90,180,270],r=8.8;for(let n=0;n<4;n++){let i=t[n]*K/180;o6(e,Math.cos(i)*9.55,Math.sin(i)*7.85,n+1,!0,r)}for(let t=0;t<4;t++){let i=n[t]*K/180;o6(e,Math.cos(i)*10,Math.sin(i)*8.25,t+5,!1,r)}X(e,J.brick,5.2,5.6,22.2,0,r,0,8),X(e,J.white,5.55,5.7,.55,0,13.8,0,8),X(e,J.white,5.45,5.55,.55,0,20.6,0,8),X(e,J.white,5.7,5.8,.65,0,30.3,0,8);for(let t=0;t<8;t++){let n=t*K/4+K/8;Y(e,J.window,.42,3.4,.16,Math.sin(n)*5.1,15,Math.cos(n)*5.1,n),Y(e,J.window,.42,3,.16,Math.sin(n)*5,23.5,Math.cos(n)*5,n)}let i=[[5.8,5.2,4.3],[5.2,4.5,4],[4.5,3.6,4.2],[3.6,2.7,4.4],[2.7,1.8,4.6],[1.8,1.05,3.5]],a=31;for(let t=0;t<i.length;t++){let n=i[t];X(e,t%2==0?J.roofGreen:J.cream,n[1],n[0],n[2],0,a,0,8),a+=n[2]}X(e,J.white,1.15,1.3,2.2,0,a,0,8),E3(e,J.gold,1.65,3.6,0,a+2.15,0,18),Z(e,J.goldLight,.2,0,a+5.8,0,8,6),x3(e,J.goldLight,0,a+5.9,0,3);for(let t of[-1,1])for(let n of[-1,1])X(e,J.brick,.48,.62,2.6,t*8,r,n*7.3,6),d3(e,J.roofGreen,.82,2.2,t*8,11.4,n*7.3,6),Z(e,J.gold,.16,t*8,13.75,n*7.3,6,5)}function o6(e,t,n,r,i,a){let o=i?2.2:1.6,s=i?8.5:6.3,c=i?2.85:2.05,l=i?5.7:4.35;X(e,i?J.white:J.brickLight,o,o*1.06,s,t,a,n,8),X(e,J.white,o+.28,o+.32,.5,t,a,n,8),X(e,J.white,o+.14,o+.14,.34,t,a+s-.42,n,8);for(let r=0;r<4;r++){let c=r*K/2+K/4;Y(e,J.window,.36,i?2.4:1.8,.14,t+Math.sin(c)*o*.93,a+s*.3,n+Math.cos(c)*o*.93,c)}let u=a+s;r%4,i?r===1?t6(e,[J.roofGreen,J.goldLight,J.roofGreen,J.goldLight],c,l,t,u,n,4,16):r===2?e6(e,J.red,J.white,c,l,t,u,n,8,16):r===3?e6(e,J.blue,J.goldLight,c,l,t,u,n,8,16):e6(e,J.roofGreen,J.goldLight,c,l,t,u,n,8,16):r===5?e6(e,J.roofGreen,J.goldLight,c,l,t,u,n,8,16):r===6?t6(e,[J.red,J.cream,J.red,J.cream],c,l,t,u,n,4,16):r===7?e6(e,J.blue,J.white,c,l,t,u,n,8,16):t6(e,[J.gold,J.roofGreen,J.gold,J.roofGreen],c,l,t,u,n,4,16),Z(e,J.goldLight,i?.2:.16,t,u+l+.05,n,8,6),x3(e,J.goldLight,t,u+l+.15,n,i?2.9:2.4)}function s6(e,t){Y(e,J.facadePale,236,20,36,0,0,-2),Y(e,J.creamLight,236,20,4,0,0,18),Y(e,J.cream,236.8,.9,40.8,0,0,0),Y(e,J.white,237.4,.85,41.4,0,19.4,0),Y(e,J.white,237,1.1,.7,0,20.25,20.2),Y(e,J.white,237,1.1,.7,0,20.25,-20.2),Y(e,J.slate,235,.4,35,0,20,-2);let n=[-12.4,-2,8.4];for(let t=0;t<3;t++){let r=n[t],i=new gl(4.5,4.5,202,14,1,!0,0,K);i.rotateZ(K/2),i.translate(0,20,r),e.add(i,J.glassBlue),Y(e,J.white,202,.55,.5,0,19.95,r-4.5),Y(e,J.white,202,.55,.5,0,19.95,r+4.5),Y(e,J.white,202,.35,.35,0,24.35,r);for(let t=-96;t<=96;t+=16){let n=new uf(4.56,.15,4,12,K);n.rotateY(K/2),n.translate(t,20,r),e.add(n,J.white)}for(let t=-70;t<=70;t+=35)X(e,J.glassLight,.95,1.25,1.15,t,24.35,r,8),Z(e,J.glassLight,1.05,t,25.5,r,8,5,.8),X(e,J.white,.22,.3,.7,t,26.3,r,6)}let r=228/22;for(let t=0;t<22;t++){let n=-114+r*(t+.5);if(Q(e,J.white,J.window,5.2,7.4,n,.7,20),Q(e,J.white,J.window,3.3,4,n,10.35,20),b3(e,J.white,J.window,2.9,2.5,n,16,20),t>0){let n=-114+r*t;Y(e,J.white,.62,18.6,.36,n,.6,20.15),Y(e,J.white,.95,.44,.5,n,19,20.2)}}for(let t=0;t<22;t++){let n=-114+r*(t+.5);b3(e,J.white,J.window,3.1,4.4,n,10.6,-20,K),b3(e,J.white,J.window,3.1,4.4,n,15.3,-20,K)}for(let t=-1;t<=1;t+=2){let n=t*118;for(let r=0;r<4;r++){let i=-15+r*9;b3(e,J.white,J.window,3,4.6,n,10.2,i,t*K/2),b3(e,J.white,J.window,3,4.6,n,15.4,i,t*K/2)}}Y(e,J.white,28,4.6,2,0,20.7,20),Y(e,J.gold,16,.9,.5,0,21.6,21.15),Y(e,J.white,20,1.05,.6,0,23.2,20.9);let i=new hu;i.moveTo(-11,0),i.lineTo(11,0),i.lineTo(0,4),i.closePath();let a=new Ed(i,{depth:1.4,bevelEnabled:!1,curveSegments:1});a.translate(0,24.15,19.9),e.add(a,J.white),Y(e,J.gold,3,1.5,.45,0,24.8,21.25),Z(e,J.goldLight,.55,0,26.55,21.2,8,6);for(let t of[-1,1])X(e,J.white,.55,.75,2.6,t*11.6,20.6,20.7,8),Z(e,J.gold,.7,t*11.6,23.5,20.7,10,6);Y(e,J.whiteWarm,24,.25,1.2,0,0,20.6),Y(e,J.whiteWarm,22,.25,1.2,0,0,21.8),Y(e,J.whiteWarm,20,.25,1.2,0,0,23);for(let t=0;t<12;t++)r6(e,-110+t*20,22.8,5.2);for(let t=0;t<8;t++){let n=-91+t*26+(t%2?3:0);Y(e,J.cream,2.1,.55,2.1,n,0,25.5),n6(e,n,25.5,.72,t)}}function c6(e,t,n,r,i,a,o,s){let c=new hu;c.moveTo(-n/2,0),c.lineTo(n/2,0),c.lineTo(0,r),c.closePath();let l=new Ed(c,{depth:i,bevelEnabled:!1,curveSegments:1});l.translate(a,o,s),e.add(l,t)}function l6(e,t,n,r,i,a){let o=new hl(n,18);o.translate(r,i,a),e.add(o,t)}function u6(e,t){Y(e,J.brick,84,24,34,0,0,-13),Y(e,J.brickDark,85.2,1.2,35,0,0,-13),Y(e,J.white,84.6,.7,34.6,0,23.2,-13);for(let t of[-1,1]){Y(e,J.brick,8,20,24,t*46,0,-16),Y(e,J.white,8.5,.5,24.5,t*46,19.4,-16),_3(e,J.roofGreen,8,24,4.1,t*46,20,-16);for(let n of[-27.3,-4.7])Y(e,J.white,.6,20,.6,t*50,0,n)}for(let t=0;t<8;t++)_3(e,t%2==0?J.roofGreen:J.roofGreenLight,10.5,34,6.6,-36.75+t*10.5,24,-13),Y(e,J.goldDark,10.5,.28,.36,-36.75+t*10.5,30.35,-13);Y(e,J.goldDark,84,.5,.55,0,30.15,-13);for(let t=0;t<19;t++){let n=-40.5+t*4.5;Y(e,J.white,1.25,1.05,.55,n,24.05,4.06)}for(let t=0;t<19;t++){let n=-40.5+t*4.5;Y(e,J.white,1.2,.85,.5,n,24.05,-30.1)}for(let t of[-1,1]){let n=t*35.5,r=8.5;Y(e,J.brick,12,30,12,n,0,r),Y(e,J.brickDark,12.5,1.1,12.5,n,0,r),Y(e,J.white,12.8,.6,12.8,n,13,r),Y(e,J.white,12.8,.65,12.8,n,29.3,r);for(let t of[-1,1])for(let i of[-1,1])Y(e,J.stalinLight,.85,27.4,.85,n+t*5.75,1.4,r+i*5.75);for(let i of[7.2,18])Q(e,J.white,J.window,1.9,4.3,n,i,14.5),Q(e,J.white,J.window,1.9,4.3,n+t*6,i,r,t*K/2),Q(e,J.white,J.window,1.6,3.6,n-t*6,i,r,-t*K/2);Y(e,J.white,12.5,.55,12.5,n,15,r),Y(e,J.brick,9.4,5.3,9.4,n,30,r),Y(e,J.white,9.9,.5,9.9,n,29.95,r),Y(e,J.white,9.9,.5,9.9,n,34.85,r),f3(e,J.roofGreen,4.95,4.8,n,35.35,r),Y(e,J.stalinLight,2.5,1.2,2.5,n,40.15,r),f3(e,J.roofGreen,1.8,3.7,n,41.35,r),Z(e,J.gold,.45,n,45.3,r,8,6),X(e,J.goldLight,.12,.12,1.1,n,45.4,r,6),f3(e,J.roofGreen,.4,.8,n,46.5,r)}for(let t of[-1,1]){let n=t*44.5;Y(e,J.brick,8,21,8,n,0,-47),Y(e,J.white,8.6,.55,8.6,n,20.5,-47),f3(e,J.roofGreen,4.3,6.3,n,21,-47),Z(e,J.gold,.32,n,27.6,-47,8,6)}for(let t of[-1,1])for(let n of[18,22.4,26.9])Q(e,J.white,J.window,1.9,4.3,t*n,16.4,4),b3(e,J.white,J.window,1.9,3.5,t*n,6.3,4);Y(e,J.brick,30,27,10,0,0,9),Y(e,J.brickDark,31.1,1.1,11.1,0,0,9),Y(e,J.white,30.8,.65,10.8,0,26.4,9),_3(e,J.roofGreen,30,10,4.2,0,27,9),Y(e,J.brick,7,7,7,0,27,9),Y(e,J.white,7.6,.45,7.6,0,33.7,9),f3(e,J.roofGreen,3.85,5.2,0,34.1,9),Z(e,J.gold,.45,0,39.45,9,8,6),X(e,J.goldLight,.12,.12,1,0,39.5,9,6),Q(e,J.white,J.window,5,8.6,0,.8,14);for(let t of[-1,1])Y(e,J.white,.85,24.5,.6,t*14.4,1.2,14.15),Y(e,J.white,.7,22,.5,t*6.3,1.5,14.15),Q(e,J.white,J.window,2,4,t*9.7,5.5,14),Q(e,J.white,J.window,2,4.4,t*9.7,16,14),b3(e,J.white,J.window,1.7,2.8,t*9.7,22.3,14);y3(e,J.stalinLight,7.2,10.8,0,.5,14,0,.36),Q(e,J.white,J.window,5,8.6,0,.8,14),Y(e,J.whiteWarm,22,.9,2.7,0,0,15.7),Y(e,J.whiteWarm,20,.6,2.2,0,0,16.8),Y(e,J.whiteWarm,18,.35,1.8,0,0,17.8);for(let t of[-1,1])for(let n of[.3])Q(e,J.white,J.window,1.9,4.3,t*42,16.4,n,t*K/2),b3(e,J.white,J.window,1.9,3.5,t*42,6.3,n,t*K/2);for(let t of[-32,-21,-10,0,10,21,32])Q(e,J.white,J.window,1.9,4.3,t,16.4,-30,K),b3(e,J.white,J.window,1.9,3.5,t,6.3,-30,K);Y(e,J.brick,80,20,22,0,0,-41),Y(e,J.brickDark,81,1.2,22.6,0,0,-41),Y(e,J.white,80.6,.55,22.6,0,19.5,-41),_3(e,J.roofGreen,80,22,5.2,0,20,-41);for(let t of[-30,-18,-6,6,18,30])Q(e,J.white,J.window,2,4.6,t,11.5,-52,K),b3(e,J.white,J.window,1.9,3.2,t,4,-52,K);for(let t of[-1,1])Y(e,J.white,1.1,19,.6,t*39.4,.7,-52.1)}function d6(e){Y(e,J.whiteWarm,74,3.4,64,0,0,0),Y(e,J.white,72,1.6,62,0,3.4,0),Y(e,J.white,64,.45,52,0,5,0);for(let t=0;t<6;t++)Y(e,J.white,16+t*1.4,.8*(t+1),1.1,0,0,35-t*1.08);Y(e,J.white,60,45,48,0,5,0),Y(e,J.whiteWarm,61.2,1.8,49.2,0,5,0),Y(e,J.whiteWarm,61.2,.7,49.2,0,48,0),Y(e,J.white,61.6,1.3,49.6,0,48.7,0);for(let t of[-18,-9,9,18])Q(e,J.white,J.window,4.3,12,t,31.5,24),Q(e,J.white,J.window,4.3,9.5,t,8,24);for(let t of[-27.5,-22.3,-13.5,-4.5,4.5,13.5,22.3,27.5])Y(e,J.whiteWarm,1.1,41,.5,t,6.5,24.15),Y(e,J.whiteWarm,1.1,41,.5,t,6.5,-24.15);for(let t of[-1,1]){for(let n of[-15,0,15])Q(e,J.white,J.window,4,11,t*30,32,n,t*K/2),Q(e,J.white,J.window,4,8.8,t*30,8.5,n,t*K/2);Y(e,J.whiteWarm,.5,41,1,t*30.15,6.5,-19.5),Y(e,J.whiteWarm,.5,41,1,t*30.15,6.5,19.5)}for(let t of[-18,-9,0,9,18])Q(e,J.white,J.window,4.3,12,t,31.5,-24,K);for(let t of[-18,-9,9,18])Q(e,J.white,J.window,4.3,9.5,t,8,-24,K);Y(e,J.white,20,22,5,0,5,26.5),Q(e,J.white,J.window,9,14.5,0,5,29),y3(e,J.whiteWarm,11,17.6,0,5,29.02,0,.18);for(let t of[-8.6,-5.85,5.85,8.6])X(e,J.whiteWarm,.48,.6,18.3,t,5,29.15,10),Y(e,J.white,1.4,.6,1.4,t,5,29.15),Y(e,J.white,1.5,.65,1.5,t,22.7,29.15);Y(e,J.white,21.6,2,6.5,0,27,27),c6(e,J.white,21.6,4.4,2.2,0,29,29.5),l6(e,J.gold,1.2,0,31,31.72),Y(e,J.whiteWarm,21.6,.6,2.6,0,29,29.55),X(e,J.white,13.5,13.8,14,0,50,0,16),X(e,J.whiteWarm,14,14,.7,0,50,0,16),X(e,J.gold,14.1,14.1,.45,0,62.9,0,16),X(e,J.white,14.3,14.3,.8,0,63.3,0,16);for(let t=0;t<12;t++){let n=t*a3/12,r=Math.sin(n)*13.35,i=Math.cos(n)*13.35;Q(e,J.white,J.window,2.5,7.2,r,53.3,i,n)}E3(e,J.gold,17.2,21.2,0,64.2,0,24),X(e,J.white,3.2,3.4,4.2,0,85.4,0,12),X(e,J.gold,3.7,3.7,.45,0,89.4,0,12),E3(e,J.gold,3.35,4.3,0,89.4,0,16),Z(e,J.goldLight,.42,0,93.75,0,8,6),x3(e,J.goldLight,0,94.05,0,10.8);for(let t of[-1,1])for(let n of[-1,1]){let r=t*20.5,i=n*15.5;X(e,J.white,4.2,4.5,8,r,50,i,12),X(e,J.gold,4.5,4.5,.35,r,57.6,i,12);for(let t=0;t<4;t++){let n=t*K/2;Q(e,J.white,J.window,1.4,3,r+Math.sin(n)*4.25,52.2,i+Math.cos(n)*4.25,n)}E3(e,J.gold,4.95,7,r,58,i,16),Z(e,J.goldLight,.22,r,65.05,i,8,6),x3(e,J.goldLight,r,65.15,i,4.4)}}function f6(e,t,n,r){Y(e,J.bronze,.7,.95,2,t,n+.85,r);let i=new ml(.5,1.35,.62);i.rotateX(-.5),i.translate(t,n+1.95,r+.92),e.add(i,J.bronze),Y(e,J.bronze,.4,.42,.78,t,n+2.42,r+1.3);for(let i of[-.24,.24])Y(e,J.bronze,.17,1,.17,t+i,n,r-.68),Y(e,J.bronze,.17,1,.17,t+i,n,r+.68);let a=new ml(.2,.95,.22);a.rotateX(.55),a.translate(t,n+1.2,r-1.14),e.add(a,J.bronze)}function p6(e){Y(e,J.creamLight,92,28,46,0,0,-8),Y(e,J.cream,93.4,7.2,47.4,0,0,-8),Y(e,J.white,94.4,.8,48.4,0,6.9,-8),Y(e,J.white,95.2,.85,49.2,0,27.2,-8),Y(e,J.white,94,.5,48,0,14,-8),Y(e,J.roofDark,90,1.2,44,0,28,-8),_3(e,J.roofDark,86,41,5,0,29,-8),Y(e,J.roofDark,78,.5,1.2,0,33.8,-8);for(let t of[-1,1]){for(let n of[29.5,36.4,43])Q(e,J.white,J.window,2.2,4.8,t*n,8,15),b3(e,J.white,J.window,2.1,3.4,t*n,16,15),b3(e,J.white,J.window,2.1,2.4,t*n,22.2,15);for(let n of[25.6,32.9,40,45.3])Y(e,J.white,.8,20,.4,t*n,7.3,15.15)}for(let t of[-1,1]){for(let n of[-23,-11,1,9])Q(e,J.white,J.window,2.2,4.8,t*46,8,n,t*K/2),b3(e,J.white,J.window,2.1,3.4,t*46,16,n,t*K/2);Y(e,J.white,.4,20,.8,t*46.15,7.3,-8)}for(let t of[-33,-22,-11,0,11,22,33])b3(e,J.white,J.window,2.2,4.2,t,16.2,-31,K),b3(e,J.white,J.window,2.2,4.2,t,8.4,-31,K);Y(e,J.creamLight,22,16,3,0,0,-32.4),Y(e,J.white,22.5,.6,3.4,0,15.5,-32.4),Y(e,J.whiteWarm,50,2.5,13,0,0,20.5),Y(e,J.white,47,.8,11,0,2.5,20.5);for(let t=0;t<8;t++){let n=-21+t*6;Y(e,J.white,2.15,.5,2.15,n,3.3,23),X(e,J.white,.82,1.05,15,n,3.8,23,12),Y(e,J.white,2.15,.55,2.15,n,18.8,23)}Y(e,J.white,48.2,2.8,10.8,0,19.35,20.3),Y(e,J.white,48.8,.35,11.4,0,22.15,20.3);for(let t=0;t<14;t++)Y(e,J.creamLight,1.3,1,.3,-22.5+t*3.46,20.4,25.75);_3(e,J.white,50,11.2,8.4,0,21.5,20.4),c6(e,J.white,46,8.4,2.4,0,21.5,25.5),l6(e,J.gold,1.5,0,25.6,27.95);let t=new uf(1.95,.22,5,18);t.translate(0,25.6,27.96),e.add(t,J.gold);for(let t=0;t<4;t++)Y(e,J.white,44-t*2,.55*(t+1),1.4,0,0,29-t*1.2);Y(e,J.bronzeLight,13.4,.5,4.2,0,29.9,20.4);for(let t=0;t<4;t++)f6(e,-4.2+t*2.8,30.4,20.849999999999998);Y(e,J.bronze,2.6,1.15,1.6,0,30.4,19.15);for(let t of[-1.45,1.45]){let n=new gl(.9,.9,.28,12,1,!1);n.rotateZ(K/2),n.translate(t,31.299999999999997,19.15),e.add(n,J.bronze)}X(e,J.bronze,.3,.44,2.5,0,31.4,19.15,8),Z(e,J.bronze,.36,0,34.1,19.15,8,6);for(let t of[-1,1]){let n=new ml(.2,.2,1.6);n.rotateX(-.55),n.translate(t*.42,33.15,19.849999999999998),e.add(n,J.bronze)}let n=new uf(.55,.1,4,12);n.translate(0,34.85,20),e.add(n,J.bronzeLight),Y(e,J.bronzeLight,.12,.9,.12,0,34.3,20)}function m6(e,t){let n=[{hw:28,y0:0,y1:70,z0:-39,z1:31,cols:[-20,-10,0,10,20],zcols:[-30,-17,-4,9,22],rows:[8,20,32,44,56]},{hw:23,y0:70,y1:125,z0:-27,z1:19,cols:[-15,-5,5,15],zcols:[-20,-8,4,12],rows:[76,89,102,115]},{hw:18,y0:125,y1:170,z0:-22,z1:14,cols:[-10.5,0,10.5],zcols:[-13,0,13],rows:[131,143,155]},{hw:13,y0:170,y1:210,z0:-17,z1:9,cols:[-6.5,6.5],zcols:[-8,0,8],rows:[176,188,200]},{hw:8,y0:210,y1:240,z0:-12,z1:4,cols:[0],zcols:[0],rows:[214,226]}];for(let t=0;t<n.length;t++){let r=n[t],i=r.hw*2,a=r.z1-r.z0,o=(r.z0+r.z1)/2;Y(e,J.stalin,i,r.y1-r.y0,a,0,r.y0,o),Y(e,J.brickDark,i+1,t===0?2:1,a+1,0,r.y0,o),Y(e,J.stalinLight,i+.7,.7,a+.7,0,r.y1-.7,o);for(let t of[-1,1])for(let n of[-1,1])Y(e,J.stalinLight,2.2,r.y1-r.y0-1.4,2.2,t*(r.hw-.8),r.y0+.7,o+n*(a/2-.8));Y(e,J.stalinLight,i+.5,.5,a+.5,0,(r.y0+r.y1)/2,o);for(let t of r.rows){for(let n of r.cols)b3(e,J.stalinLight,J.window,2.6,4.3,n,t,r.z1,0),b3(e,J.stalinLight,J.window,2.6,4.3,n,t,r.z0,K);for(let n of r.zcols)b3(e,J.stalinLight,J.window,2.4,4.2,r.hw,t,n,K/2),b3(e,J.stalinLight,J.window,2.4,4.2,-r.hw,t,n,-K/2)}}for(let t of[-1,1]){Y(e,J.stalin,61,42,135,t*58.5,0,47.5),Y(e,J.brickDark,62,2,136,t*58.5,0,47.5),Y(e,J.stalinLight,50,10,95,t*60,42,47.5),Y(e,J.stalin,34,8,60,t*60,52,47.5),Y(e,J.stalinLight,35,.7,61,t*60,59.2,47.5),Y(e,J.stalinLight,62,.7,136,t*58.5,41.4,47.5);for(let n of[35,43,51,59,67,75,83])for(let r of[6,15,24,33])b3(e,J.stalinLight,J.window,2.5,4.2,t*n,r,115,0);for(let n of[-14,-2,10,22,34,46,58,70,82,94,106])for(let r of[6,15,24,33])b3(e,J.stalinLight,J.window,2.3,4,t*89,r,n,t*K/2);for(let n of[30,39,47,55,63,71,79,87])Y(e,J.stalinLight,.85,41,.45,t*n,1.2,115.1);let n=t*80;Y(e,J.stalin,16,66,16,n,0,100),Y(e,J.stalinLight,16.9,.9,16.9,n,65,100),Y(e,J.stalin,12,18,12,n,66,100),Y(e,J.stalinLight,12.8,.7,12.8,n,83.4,100),Y(e,J.stalinLight,8.6,12,8.6,n,84,100),Y(e,J.stalinLight,9.2,.7,9.2,n,95.4,100),X(e,J.stalinLight,4.3,6.1,4,n,96.1,100,8),d3(e,J.stalinLight,5.5,14,n,100.1,100,8),Z(e,J.gold,.55,n,114.4,100,8,6),X(e,J.goldLight,.1,.1,4.3,n,114.4,100,6);for(let t of[-4.2,4.2])for(let r of[8,20,32,44,56])b3(e,J.stalinLight,J.window,2.1,3.6,n+t,r,108,0);for(let r of[-4.2,4.2])for(let i of[8,20,32,44,56])b3(e,J.stalinLight,J.window,2.1,3.6,n+t*8,i,100+r,t*K/2);for(let n of[35,47,59,71])for(let r of[8,20])b3(e,J.stalinLight,J.window,2.5,4,t*n,r,-20,K)}for(let t of[-1,1]){Y(e,J.stalin,40,36,95,t*50,0,-77.5),Y(e,J.brickDark,41,1.8,96,t*50,0,-77.5),Y(e,J.stalinLight,30,8,70,t*50,36,-77.5),Y(e,J.stalinLight,40.6,.7,95.6,t*50,35.4,-77.5);for(let n of[40,50,60])for(let r of[5,15,25])b3(e,J.stalinLight,J.window,2.5,4,t*n,r,-125,K);for(let n of[-112,-97,-82,-67,-52])for(let r of[6,17,28])b3(e,J.stalinLight,J.window,2.3,4,t*70,r,n,t*K/2)}Y(e,J.stalin,46,58,30,0,0,-62),Y(e,J.stalinLight,32,16,24,0,58,-62),Y(e,J.stalinLight,33,.7,25,0,73.3,-62),X(e,J.stalinLight,3.2,5.2,3,0,74,-62,8),d3(e,J.stalinLight,4.8,12,0,77,-62,8),Z(e,J.gold,.45,0,88.5,-62,8,6);for(let t of[-15,-5,5,15])for(let n of[8,22,36,48])b3(e,J.stalinLight,J.window,2.5,4.2,t,n,-77,K);for(let t of[-1,1])for(let n of[-1,1]){let r=t*21.3,i=-4+n*21.3;Y(e,J.stalinLight,5.2,20,5.2,r,125,i),d3(e,J.stalinLight,3.6,9,r,145,i,8),Z(e,J.gold,.3,r,154.2,i,6,5);let a=t*16.6,o=-4+n*16.6;Y(e,J.stalinLight,4.2,15,4.2,a,170,o),d3(e,J.stalinLight,2.9,7.5,a,185,o,8),Z(e,J.gold,.25,a,192.7,o,6,5);let s=t*11.6,c=-4+n*11.6;Y(e,J.stalinLight,3.4,11,3.4,s,210,c),d3(e,J.stalinLight,2.3,6,s,221,c,8),Z(e,J.gold,.2,s,227.2,c,6,5)}Y(e,J.stalinLight,34,30,10,0,0,36),Y(e,J.stalin,42,2,13,0,0,37);for(let t=0;t<8;t++){let n=-15.4+t*4.4;Y(e,J.stalinLight,1.9,.6,1.9,n,2.6,41.7),X(e,J.stalinLight,.7,.95,25,n,3.2,41.7,10),Y(e,J.stalinLight,1.8,.6,1.8,n,27.9,41.7)}Y(e,J.stalinLight,34,2.6,4.7,0,28.5,41.8),c6(e,J.stalinLight,34,4.2,2,0,31.1,41.8),l6(e,J.gold,1.4,0,32.8,43.85),Q(e,J.stalinLight,J.window,8,13,0,2,41);for(let t=0;t<7;t++)Y(e,J.stalinLight,26+t*1.6,.55*(t+1),1.3,0,0,49.5-t*1.2);X(e,J.stalinLight,4.5,6.6,5,0,240,-4,8),d3(e,J.stalinLight,4.5,39,0,245,-4,8),Z(e,J.goldLight,.9,0,284.3,-4,8,6),i6(e,J.starGold,4.3,0,288.5,-4,.7),X(e,J.goldLight,.09,.32,7.5,0,292.5,-4,6)}function h6(e){X(e,J.concreteDark,32,33.5,7,0,0,0,32),X(e,J.glassDark,32.15,32.15,2.2,0,2.4,0,32),X(e,J.concrete,29,31.5,1.6,0,7,0,32);let t=new rf([[24,7],[23,11],[20.5,18],[16.2,31],[11.8,52],[8.7,74],[6.6,95]].map(e=>new B(e[0],e[1])),24);e.add(t,J.concrete);for(let t=0;t<8;t++){let n=t*a3/8;S3(e,J.concrete,.62,Math.sin(n)*22.5,8,Math.cos(n)*22.5,Math.sin(n)*6.7,92,Math.cos(n)*6.7,6)}X(e,J.whiteCool,6.7,6.9,1,0,94,0,24),X(e,J.concrete,3.7,6.6,223,0,95,0,24);let n=e=>6.6-2.9*(e-95)/223;for(let t of[130,188,246,300])X(e,J.whiteCool,n(t)+.4,n(t)+.4,1.25,0,t,0,24);for(let t=0;t<12;t++){let r=t*a3/12;S3(e,J.steel,.09,Math.sin(r)*n(98),98,Math.cos(r)*n(98),Math.sin(r)*n(318),318,Math.cos(r)*n(318),4)}X(e,J.concrete,5.6,3.7,6,0,318,0,24),X(e,J.whiteCool,9.4,7,3,0,322,0,24),X(e,J.glassDark,11.2,11.2,9.2,0,325,0,24),X(e,J.whiteCool,12.2,11.5,1.4,0,334.2,0,24),X(e,J.glassBlue,11.8,11.8,4.8,0,335.6,0,24),X(e,J.whiteCool,12,12,1.2,0,340.4,0,24),X(e,J.glassDark,10.8,11,7.4,0,341.6,0,24),X(e,J.whiteCool,11,11,1.2,0,349,0,24),X(e,J.glassLight,8.7,9,8,0,350.2,0,24),X(e,J.whiteCool,9.2,9.2,1.8,0,358.2,0,24),X(e,J.concrete,4.2,8.6,1.8,0,360,0,24);for(let t=0;t<16;t++){let n=t*a3/16;Y(e,J.whiteCool,.3,20,.3,Math.sin(n)*11.35,329,Math.cos(n)*11.35,n)}X(e,J.concrete,2.2,4.2,25,0,360,0,16),X(e,J.concrete,1.7,2.5,50,0,385,0,12),X(e,J.red,1.55,1.7,6,0,435,0,12),X(e,J.whiteCool,.92,1.55,39,0,441,0,12),X(e,J.red,.82,.92,6,0,480,0,12),X(e,J.whiteCool,.46,.82,29,0,486,0,10),X(e,J.red,.4,.46,6,0,515,0,10),X(e,J.whiteCool,0,.4,19,0,521,0,10),Z(e,J.red,.55,0,540,0,6,4)}function g6(e,t){Y(e,J.white,10,9,10,0,0,2),Y(e,J.whiteWarm,10.5,.6,10.5,0,0,2),Y(e,J.whiteWarm,10.5,.45,10.5,0,8.6,2),_3(e,J.roofGreen,10.4,10.4,3.4,0,9,2),Y(e,J.white,5.2,7,2.8,0,0,-4.1),_3(e,J.roofGreen,5.2,2.8,1.8,0,7,-4.1),Y(e,J.whiteWarm,5.5,.35,3.1,0,6.65,-4.1);for(let t of[-1,1])Q(e,J.whiteWarm,J.window,1.5,3.2,t*5,3.4,.2,t*K/2),Q(e,J.whiteWarm,J.window,1.5,3.2,t*5,3.4,4.2,t*K/2),Y(e,J.whiteWarm,.35,8.6,.6,t*5.05,.5,-.9),Y(e,J.whiteWarm,.35,8.6,.6,t*5.05,.5,6.7);X(e,J.white,2.1,2.35,3.6,0,10,1.5,8),X(e,J.whiteWarm,2.45,2.45,.35,0,13.5,1.5,8);for(let t=0;t<4;t++){let n=t*K/2;Q(e,J.whiteWarm,J.window,.8,2.2,Math.sin(n)*2.1,10.7,1.5+Math.cos(n)*2.05,n)}E3(e,J.gold,2.45,4.2,0,13.55,1.5,16),Z(e,J.goldLight,.18,0,17.72,1.5,8,6),x3(e,J.goldLight,0,17.8,1.5,3.2);let n=9.6;Y(e,J.white,4.8,14,4.8,0,0,n),Y(e,J.whiteWarm,5.3,.7,5.3,0,0,n),Y(e,J.whiteWarm,5.3,.45,5.3,0,13.9,n),Q(e,J.whiteWarm,J.window,2.2,4,0,.15,12);for(let t of[-1,1])Q(e,J.whiteWarm,J.window,.9,2.5,t*2.4,4.2,n,t*K/2),Q(e,J.whiteWarm,J.window,.9,2.5,t*2.4,8.7,n,t*K/2),Q(e,J.whiteWarm,J.window,.9,2.5,t*2.4,4.2,n,t*K/2);Y(e,J.white,3.8,4.3,3.8,0,14.3,n),Y(e,J.whiteWarm,4.3,.4,4.3,0,14.3,n),Y(e,J.whiteWarm,4.3,.4,4.3,0,18.3,n),Q(e,J.whiteWarm,J.window,1.7,2.9,0,14.8,11.53),Q(e,J.whiteWarm,J.window,1.7,2.9,0,14.8,7.67,K),Q(e,J.whiteWarm,J.window,1.7,2.9,1.93,14.8,n,K/2),Q(e,J.whiteWarm,J.window,1.7,2.9,-1.93,14.8,n,-K/2),f3(e,J.roofGreen,2.75,4.5,0,18.45,n),Z(e,J.gold,.3,0,23.05,n,8,6),x3(e,J.goldLight,0,23.15,n,2.1),Y(e,J.white,6,.25,1,0,0,12.7),Y(e,J.white,5.2,.22,1,0,0,13.6)}function _6(e,t,n=0){let r=192+Math.floor(t()*46),i=n>0?n%3:Math.floor(t()*3),a=r*.28,o=r*.5,s=r*.64,c=r*.76,l=r*.84,u=r*.895,d=[{half:26,y0:0,y1:a,cols:[-17,-9,0,9,17],zcols:[-17,-9,0,9,17],rows:[r*.07,r*.125,r*.18,r*.23],w:2.3,wh:r*.03},{half:18.5,y0:a,y1:o,cols:[-11,-4,4,11],zcols:[-11,-4,4,11],rows:[r*.32,r*.38,r*.44],w:2.3,wh:r*.028},{half:13,y0:o,y1:s,cols:[-7,0,7],zcols:[-7,0,7],rows:[r*.54,r*.595],w:2.2,wh:r*.027},{half:7.5,y0:s,y1:c,cols:[-3.5,3.5],zcols:[-3.5,3.5],rows:[r*.66,r*.715],w:2,wh:r*.025},{half:4.5,y0:c,y1:l,cols:[0],zcols:[0],rows:[r*.79,r*.818],w:1.8,wh:r*.022}];for(let t=0;t<d.length;t++){let n=d[t];Y(e,J.stalin,n.half*2,n.y1-n.y0,n.half*2,0,n.y0,0),Y(e,J.stalinLight,n.half*2+.7,.55,n.half*2+.7,0,n.y1-.55,0),t>0&&Y(e,J.brickDark,n.half*2+.5,.55,n.half*2+.5,0,n.y0,0);for(let t of[-1,1])for(let r of[-1,1])Y(e,J.stalinLight,1.8,n.y1-n.y0-1.3,1.8,t*(n.half-.85),n.y0+.6,r*(n.half-.85));for(let t=0;t<n.rows.length;t++){let r=n.rows[t];for(let i=0;i<n.cols.length;i++){let a=n.cols[i],o=(t+i)%9==0?J.windowWarm:J.window;b3(e,J.stalinLight,o,n.w,n.wh,a,r,n.half,0),b3(e,J.stalinLight,o,n.w,n.wh,a,r,-n.half,K),b3(e,J.stalinLight,o,n.w,n.wh,n.half,r,n.zcols[i],K/2),b3(e,J.stalinLight,o,n.w,n.wh,-n.half,r,n.zcols[i],-K/2)}}}Y(e,J.stalinLight,53,.9,53,0,0,0),Y(e,J.brickDark,52.5,r*.028,52.5,0,0,0),y3(e,J.stalinLight,7,r*.093,0,r*.008,26,0,.5),Q(e,J.stalinLight,J.window,5,r*.074,0,r*.018,26),Y(e,J.stalinLight,13,r*.012,2.6,0,r*.097,26.7);for(let t of[-5.4,5.4])X(e,J.stalinLight,.42,.55,r*.08,t,0,26.9,8),Y(e,J.stalinLight,1.25,.35,1.25,t,r*.08,26.9);for(let t of[-1,1])for(let n of[-1,1]){let i=t*15.7,a=n*15.7;Y(e,J.stalinLight,5.2,r*.07,5.2,i,o,a),Y(e,J.stalinLight,5.9,.45,5.9,i,o+r*.07-.45,a),f3(e,J.stalinLight,3.35,r*.05,i,o+r*.07,a),Z(e,J.gold,.28,i,o+r*.122,a,6,5)}if(i===0)for(let t of[-1,1]){Y(e,J.stalin,20,r*.14,28,t*34.5,0,2),Y(e,J.stalinLight,20.7,.55,28.7,t*34.5,r*.135,2),Y(e,J.stalin,15,r*.04,22,t*34.5,r*.14,2);for(let n of[r*.04,r*.083,r*.12])for(let i of[28.5,35,41])b3(e,J.stalinLight,J.window,2.2,r*.026,t*i,n,16);Y(e,J.stalin,11,r*.22,11,t*42,0,4),Y(e,J.stalinLight,11.5,.5,11.5,t*42,r*.215,4),Y(e,J.stalinLight,8.2,r*.035,8.2,t*42,r*.22,4),d3(e,J.stalinLight,4.5,r*.05,t*42,r*.255,4,8),X(e,J.goldLight,.1,.1,r*.03,t*42,r*.3,4,6)}else if(i===1)for(let t of[-1,1]){Y(e,J.stalin,15,r*.11,26,t*32.5,0,0),Y(e,J.stalinLight,15.6,.5,26.6,t*32.5,r*.105,0),Y(e,J.stalinLight,10,r*.035,18,t*33,r*.11,0);for(let n of[-1,1])Y(e,J.stalinLight,5,r*.075,5,t*41.5,r*.11,n*12.5),f3(e,J.stalinLight,3.2,r*.04,t*41.5,r*.185,n*12.5),Z(e,J.gold,.24,t*41.5,r*.226,n*12.5,6,5)}else{Y(e,J.stalin,28,r*.16,22,0,0,-33),Y(e,J.stalinLight,28.7,.6,22.7,0,r*.154,-33),Y(e,J.stalin,18,r*.05,16,0,r*.16,-33),Y(e,J.stalinLight,19,.5,17,0,r*.205,-33),d3(e,J.stalinLight,5,r*.05,0,r*.21,-33,8),X(e,J.goldLight,.1,.35,r*.03,0,r*.255,-33,6);for(let t of[-1,1]){Y(e,J.stalin,16,r*.15,24,t*31,0,-19),Y(e,J.stalinLight,16.6,.5,24.6,t*31,r*.145,-19);for(let n of[r*.04,r*.082,r*.12])b3(e,J.stalinLight,J.window,2.2,r*.026,t*31,n,-7)}}X(e,J.stalinLight,3,4.6,u-l,0,l,0,8),X(e,J.stalinLight,3.9,3.9,.55,0,u,0,8),X(e,J.stalinLight,2,3,.9,0,u+.55,0,8);let f=Math.max(5.2,r*.034);d3(e,J.stalinLight,3.1,r-f-u-1.45,0,u+1.45,0,8),Z(e,J.gold,.5,0,r-f-.95,0,8,6),i6(e,J.starGold,f,0,r-f,0,.6)}function v6(e,t,n,r){h3(e,J.grassDark,r+3.2,t,.255,n,28),X(e,J.cream,r+.55,r+.8,.95,t,.24,n,28),X(e,J.white,r+.7,r+.7,.18,t,1.14,n,28),h3(e,J.water,r-.35,t,1.36,n,28),X(e,J.cream,1.25,2,1.25,t,1.36,n,12),X(e,J.gold,1.5,1.85,.35,t,2.55,n,12);for(let r=0;r<10;r++){let i=r*a3/10;d3(e,J.gold,.42,4.6+r%3*.5,t+Math.sin(i)*.95,2.7,n+Math.cos(i)*.95,6)}d3(e,J.goldLight,.55,6.6,t,2.7,n,8),Z(e,J.goldLight,.55,t,9.45,n,8,6);for(let i=0;i<8;i++){let a=i*a3/8+.2,o=r*.56,s=2.6+i%4*1.15;X(e,J.waterLight,.07,.17,s,t+Math.sin(a)*o,1.3,n+Math.cos(a)*o,5),Z(e,J.waterLight,.28,t+Math.sin(a)*o,1.3+s,n+Math.cos(a)*o,6,4)}}function y6(e,t){Y(e,J.plaza,112,.22,136,0,0,28),Y(e,J.path,10,.1,76,0,.22,28),Y(e,J.path,109,.1,5,0,.22,34);for(let t of[-1,1])Y(e,J.grass,15,.16,34,t*45,.22,44),Y(e,J.grass,26,.16,22,t*34,.22,10),Y(e,J.grassLight,12,.18,5,t*44.5,.38,44),Y(e,J.grassDark,12,.18,5,t*44.5,.38,56);for(let t of[-22,22])for(let n of[18,60])Y(e,J.grassDark,7,.16,4,t,.22,n),Y(e,J.goldLight,6,.14,3,t,.38,n),Y(e,J.red,3.5,.14,1.5,t,.4,n);Y(e,J.creamLight,110,15,34,0,.2,-21),Y(e,J.white,111.5,1.1,35.5,0,.2,-21),Y(e,J.roofGreen,110.6,1.4,34.6,0,15.2,-21),Y(e,J.gold,110.8,.28,34.8,0,15.22,-21);for(let t of[-49.5,-40.5,-31.5,-22.5,-13.5,-4.5,4.5,13.5,22.5,31.5,40.5,49.5])Math.abs(t)<14||(Y(e,J.white,2,.5,2,t,.2,1),X(e,J.white,.62,.78,12.7,t,.7,1,10),Y(e,J.white,1.8,.55,1.8,t,13.15,1),Q(e,J.white,J.window,4.4,8.2,t,3.4,-4));Y(e,J.white,100,1.45,3,0,13.4,1),Y(e,J.gold,99,.32,2.6,0,13.42,1),Y(e,J.creamLight,26,19.6,8,0,.2,.4),Y(e,J.white,27.2,.55,9.2,0,19.6,.4),Q(e,J.white,J.window,8.2,12,0,1.2,4.4),y3(e,J.white,10.4,14.6,0,1,4.45,0,.25),Q(e,J.white,J.window,8.2,12,0,1.2,4.4);for(let t of[-9.2,-3.1,3.1,9.2])X(e,J.white,.6,.78,17.3,t,.2,4.9,10),Y(e,J.white,1.7,.5,1.7,t,17.45,4.9),Y(e,J.white,1.7,.4,1.7,t,.2,4.9);Y(e,J.white,26.4,1.4,3.2,0,18.1,4),c6(e,J.creamLight,26,3.2,2,0,19.6,3.4),l6(e,J.gold,1.25,0,21.1,5.47),Y(e,J.creamLight,38,5.4,24,0,16.4,-21),Y(e,J.white,39,.5,25,0,21.5,-21),Y(e,J.creamLight,24,3.5,18,0,21.8,-21),Y(e,J.white,25,.45,19,0,25.05,-21),X(e,J.white,7.4,7.9,3,0,25.3,-21,12),X(e,J.gold,7.95,7.95,.4,0,27.6,-21,12),p3(e,J.gold,7.5,0,28,-21,16,6,.63),X(e,J.white,1.4,1.75,1.25,0,32.72,-21,8),d3(e,J.goldLight,1.05,2.1,0,33.95,-21,8),Z(e,J.goldLight,.4,0,36.05,-21,8,6),x3(e,J.goldLight,0,36.1,-21,1.7);for(let t of[-1,1])for(let n of[-1,1]){let r=t*48,i=-21+n*13.5;Y(e,J.creamLight,5.6,3.3,5.6,r,16.4,i),X(e,J.white,1.9,2.15,1.5,r,19.7,i,8),E3(e,J.gold,2.15,2.6,r,21.2,i,12),Z(e,J.goldLight,.16,r,23.82,i,6,5),x3(e,J.goldLight,r,23.88,i,1.3)}for(let t of[-1,1])for(let n of[-30,-21,-12])Q(e,J.white,J.window,4.2,8,t*55,3.4,n,t*K/2);for(let t of[-35,-21,21,35])Q(e,J.white,J.window,4.2,8,t,3.4,-38,K);for(let t of[-1,1]){Y(e,J.creamLight,7,18,6.5,t*11.5,.2,84),Y(e,J.white,7.6,1.1,7.1,t*11.5,.2,84),Y(e,J.white,7.5,.9,7,t*11.5,17.9,84),Y(e,J.white,.75,16.5,.5,t*14.55,1.2,87.15),Y(e,J.white,.75,16.5,.5,t*8.45,1.2,87.15),X(e,J.white,.5,.62,16.2,t*11.5,1.2,87.5,8),Y(e,J.white,1.4,.55,1.4,t*11.5,17.2,87.5),l6(e,J.gold,1.5,t*11.5,11,87.27);let n=new uf(1.95,.18,5,18);n.translate(t*11.5,11,87.28),e.add(n,J.gold)}let n=new hu;n.moveTo(-15,18),n.lineTo(15,18),n.lineTo(15,26.5),n.lineTo(-15,26.5),n.closePath();let r=new mu;r.moveTo(-8,18.25),r.absarc(0,18.25,8,K,0,!0),r.lineTo(-8,18.25),n.holes.push(r);let i=new Ed(n,{depth:6.5,bevelEnabled:!1,curveSegments:10});i.translate(0,0,80.75),e.add(i,J.creamLight);for(let t of[87.3,80.7]){let n=new uf(8,.42,5,22,K);n.translate(0,18.25,t),e.add(n,J.white)}Y(e,J.gold,1.2,2.2,6.8,0,25.5,84),Y(e,J.white,32,1.25,7.6,0,26.5,84),Y(e,J.gold,30,.4,7.1,0,26.8,84),Y(e,J.creamLight,19,2.6,4,0,27.75,84),Y(e,J.white,20,.55,4.8,0,30.3,84),l6(e,J.gold,1.2,0,29,86.03),i6(e,J.starGold,1.7,0,30.9,84,.35);for(let t=0;t<3;t++)Y(e,J.white,26-t*3,.35,1.5,0,0,88.1+t*1.25);for(let t of[-1,1])Y(e,J.creamLight,2.2,.6,2.2,t*20,.2,84),Y(e,J.creamLight,1.2,7,1.2,t*20,.8,84),d3(e,J.goldLight,1,2.3,t*20,7.8,84,4),Z(e,J.gold,.55,t*20,10.2,84,8,6);v6(e,-30,46,10),v6(e,30,46,10);for(let t=0;t<6;t++){let n=10+t*12;n6(e,-51.5,n,1.15,t),n6(e,51.5,n,1.15,t+1)}for(let t=0;t<5;t++)r6(e,-16.5,8+t*16,5.6),r6(e,16.5,8+t*16,5.6)}function b6(e,t){let n=q(`stadiumShell`,0xe9e7df,{side:2,roughness:.86}),r=q(`stadiumGlass`,2966098,{side:2,metalness:.3,roughness:.3}),i=q(`stadiumBowl`,5003362,{side:2,roughness:.92}),a=q(`stadiumSeat`,0x9a3f37,{side:2,roughness:.85}),o=(t,n,r,i,a,o=64)=>{let s=new gl(n,r,i,o,1,!0);s.scale(145,1,115),s.translate(0,a+i/2,0),e.add(s,t)},s=new hl(1,56);s.scale(155.15,115*1.07,1),s.rotateX(-K/2),s.translate(0,.04,0),e.add(s,J.plaza),o(J.granite,1.02,1.035,2.3,0),o(n,.997,1.012,42,1.4),o(r,1.001,1.003,6.5,21),o(n,.985,.999,15,42),g3(e,n,.842,.982,145,115,0,57,0,64),g3(e,n,.842,.985,145,115,0,54.6,0,64);for(let t=0;t<24;t++){let r=t*a3/24;Y(e,n,.7,.42,18.6,Math.sin(r)*.912*145,57.02,Math.cos(r)*.912*115,r)}o(i,.842,.73,43,14);for(let t of[22,31.5,41,50]){let n=.73+(.842-.73)*((t-14)/43);g3(e,a,n-.006,n+.02,145,115,0,t+.24,0,64)}g3(e,J.whiteCool,.722,.742,145,115,0,14.35,0,64);let c=new hl(1,48);c.scale(105.85,83.95,1),c.rotateX(-K/2),c.translate(0,14.05,0),e.add(c,J.grassDark),g3(e,a,.36,.455,145,115,0,14.15,0,64),Y(e,J.grassDark,103,.1,68,0,14.08,0),Y(e,J.grass,100,.14,64,0,14.18,0);let l=14.33;Y(e,J.white,100,.03,.45,0,l,31.8),Y(e,J.white,100,.03,.45,0,l,-31.8),Y(e,J.white,.45,.03,64,49.8,l,0),Y(e,J.white,.45,.03,64,-49.8,l,0),Y(e,J.white,.4,.03,63.2,0,l,0),m3(e,J.white,9.1,9.45,0,14.34,0,32);for(let t of[-1,1]){Y(e,J.white,40,.03,.4,0,l,t*15.5),Y(e,J.white,.4,.03,16.4,20,l,t*23.7),Y(e,J.white,.4,.03,16.4,-20,l,t*23.7),Y(e,J.white,16.5,.03,.4,0,l,t*24);for(let n of[-1,1])X(e,J.white,.14,.14,2.4,n*3.66,l,t*31.5,6);Y(e,J.white,7.5,.25,.25,0,16.68,t*31.5),h3(e,J.white,.42,0,14.34,t*21.5,10)}for(let t=0;t<48;t++){let r=(t+.5)*a3/48,i=Math.sin(r)*145*1.006,a=Math.cos(r)*115*1.006;Y(e,n,2.9,53,4.4,i,1.5,a,r),Y(e,n,3.8,1.5,5.3,i,54.2,a,r),Y(e,n,3.8,1.2,5.3,i,1.1,a,r)}for(let t=0;t<4;t++){let r=K/4+t*K/2,i=Math.sin(r)*145*.93,a=Math.cos(r)*115*.93;X(e,n,.55,.9,11.5,i,57.3,a,8),Y(e,J.steel,7.6,4.2,.9,i,64.4,a,r);let o=Math.cos(r),s=-Math.sin(r);for(let t=0;t<2;t++)for(let n=-1;n<=1;n++)Y(e,J.lamp,1.65,1.15,.3,i+o*n*2.2+Math.sin(r)*.52,65+t*1.45,a+s*n*2.2+Math.cos(r)*.52,r);Y(e,J.steel,5.2,.35,.4,i,68.7,a,r)}}function x6(e,t){Y(e,J.grass,500,.18,300,0,0,0);let n=(t,n,r,i,a,o,s=28)=>{let c=new hl(1,s);c.scale(n,r,1),c.rotateX(-K/2),c.translate(i,a,o),e.add(c,t)};n(J.grassDark,140,78,-105,.21,18),n(J.grassLight,95,54,68,.21,32),n(J.grassDark,62,40,20,.21,-92),n(J.grassLight,46,28,-188,.21,-88),n(J.grass,95,44,-10,.21,100);let r=(t,n,r,i,a)=>{let o=r-t,s=i-n,c=Math.sqrt(o*o+s*s);Y(e,J.path,a,.07,c,(t+r)/2,.19,(n+i)/2,Math.atan2(o,s))};r(-250,-5,250,-5,7.5),r(-32,-150,-32,150,6),r(-250,118,250,70,4.6),r(-105,-150,22,-28,5),r(30,64,132,90,5.2),r(120,8,106,8,7),r(188,8,188,12,7);let i=-100;Y(e,J.whiteWarm,96,.7,62,i,.15,20),Y(e,J.glassBlue,90,10.7,50,i,.85,20),Y(e,J.whiteCool,92,.55,54,i,11.55,20);for(let t=0;t<=12;t++){let n=-145+t*7.5;Y(e,J.whiteCool,.42,10.7,.36,n,.85,45.15)}for(let t of[3.6,7.3])Y(e,J.whiteCool,90.4,.25,.3,i,t,45.2);for(let t of[-1,1]){for(let n=0;n<=7;n++)Y(e,J.whiteCool,.36,10.7,.42,i+t*45.15,.85,-5+n*7.14);Y(e,J.whiteCool,.32,.25,50.2,i+t*45.2,3.6,20),Y(e,J.whiteCool,.32,.25,50.2,i+t*45.2,7.3,20)}Y(e,J.window,13,4.4,.5,i,.85,45.4),Y(e,J.gold,30,.38,.38,i,10,45.3),Y(e,J.whiteCool,92,.45,54,i,11.55,20),Y(e,J.grassLight,22,.55,45,-130,11.95,20),Y(e,J.grassLight,22,.55,45,-70,11.95,20),Y(e,J.glassLight,42,4,30,i,11.95,20),Y(e,J.whiteCool,42.8,.35,30.8,i,15.8,20),_3(e,J.glassLight,42,30,2.6,i,16.15,20),Y(e,J.whiteCool,42.4,.28,.5,i,18.55,20);for(let t=0;t<=8;t++)Y(e,J.whiteCool,.35,2.5,.3,-121+t*5.25,16.2,35.1);Y(e,J.whiteCool,27,.45,5,i,4.7,47.6);for(let t of[-11.5,11.5])X(e,J.whiteCool,.28,.38,4.5,i+t,.2,49.6,8),Y(e,J.whiteCool,1,.3,1,i+t,4.5,49.6);for(let t=0;t<3;t++)Y(e,J.whiteWarm,26-t*2,.2,1.3,i,.18,51.5+t*1.15);let a=q(`zaryadyeAmphi`,5864263,{side:2,roughness:.95});n(J.path,12,9.1,70,.26,30);for(let t=0;t<5;t++){let n=.3+t*.14,r=n+.14,i=.26+t*.55;if(g3(e,t%2==0?J.grass:J.grassLight,n,r,38,29,70,i,30,40),t>0){let t=new gl(r,r,.55,40,1,!0);t.scale(38,1,29),t.translate(70,i-.275,30),e.add(t,a)}}g3(e,J.path,1,1.13,38,29,70,.2,30,40),Y(e,J.whiteCool,20,3,1,70,.26,18),Y(e,J.whiteCool,20.8,.35,2.4,70,3.2,18.3),Y(e,J.glassLight,18.4,3.1,1.2,70,.45,17.9);for(let t of[-10.4,10.4])Y(e,J.whiteCool,1,4.3,1,70+t,.2,18);let o=(t,n,r,i)=>{let a=r-t,o=i-n,s=Math.sqrt(a*a+o*o),c=Math.atan2(a,o),l=(t+r)/2,u=(n+i)/2;Y(e,J.whiteCool,4.8,.55,s,l,8,u,c),Y(e,J.steel,4.1,.4,s,l,7.62,u,c);let d=Math.cos(c),f=-Math.sin(c);for(let t of[-1,1])Y(e,J.whiteCool,.22,1.15,s,l+d*t*2.27,8.52,u+f*t*2.27,c);for(let r of[.17,.5]){let i=t+a*r,s=n+o*r;X(e,J.whiteCool,.55,.78,8,i,.2,s,8)}};o(106,8,150,112),o(188,8,150,112),X(e,J.whiteCool,6.4,6.6,.55,150,8,112,14);let s=new uf(6.45,.18,5,22);s.rotateX(K/2),s.translate(150,9.129999999999999,112),e.add(s,J.whiteCool),n(J.glassLight,4.5,4.5,150,8.58,112);for(let t of[106,188])X(e,J.whiteCool,3.1,3.5,8.08,t,.2,8,12),Y(e,J.whiteCool,7,.35,7,t,8.28,8),Y(e,J.whiteCool,3,2.4,.8,t,8.6,11.4);n(J.water,26,18,-176,.21,65),g3(e,J.path,.92,1.1,28.5,20,-176,.2,65,36),n(J.grassLight,7.5,4.5,-166,.26,61);let c=[],l=(e,t)=>{if(Math.abs(e)>244||Math.abs(t)>145||e>-154&&e<-46&&t>-12&&t<52||((e-70)/45)**2+((t-30)/36)**2<1.25||e>95&&e<196&&t>-2&&t<122||((e+176)/32)**2+((t-65)/23)**2<1.15||Math.abs(t+5)<5||Math.abs(e+32)<4.5)return!0;for(let n of c)if((n[0]-e)**2+(n[1]-t)**2<92)return!0;return!1};for(let n=0;n<600&&c.length<64;n++){let n=(t()*2-1)*240,r=(t()*2-1)*140;l(n,r)||(c.push([n,r]),n6(e,n,r,.85+t()*.6,c.length))}for(let t=0;t<14;t++){let n=-210+t*30;Y(e,J.roofBrown,2.4,.45,.7,n,.26,-1.6),Y(e,J.iron,.15,.45,.7,n-.9,.26,-1.6),Y(e,J.iron,.15,.45,.7,n+.9,.26,-1.6)}for(let t=0;t<9;t++)r6(e,-200+t*50,1.3,5.4)}function S6(e,t){let n=new hl(1,64);n.scale(200,175,1),n.rotateX(-K/2),n.translate(0,.04,-8),e.add(n,J.plaza),g3(e,J.asphalt,.86,.955,200,175,0,.065,-8,64),g3(e,J.path,.795,.86,200,175,0,.06,-8,64),g3(e,J.path,.355,.39,200,175,0,.06,-8,64),g3(e,J.grass,.15,.355,200,175,0,.055,-8,64),g3(e,J.grassLight,.2,.25,200,175,0,.08,-8,64),h3(e,J.water,16,0,.18,-8,28),m3(e,J.path,16,19.2,0,.16,-8,28),X(e,J.white,2.3,2.9,2.4,0,.18,-8,16),Z(e,J.gold,2.35,0,3.35,-8,14,8,1.35),X(e,J.goldLight,.18,.28,2.6,0,4.5,-8,6);for(let t=0;t<40;t++){let n=t*a3/40,r=Math.sin(n)*200*.908,i=-8+Math.cos(n)*175*.908,a=Math.cos(n)*200,o=-Math.sin(n)*175;Y(e,J.white,.4,.025,4.6,r,.08,i,Math.atan2(a,o))}for(let t=0;t<32;t++){let n=t*a3/32;n6(e,Math.sin(n)*196,-8+Math.cos(n)*170,.95+t%5*.08,t)}let r=(t,n,r,i,a,o,s,c)=>{for(let l=a+s;l<o-1;l+=s)Y(e,c,r+.3,.4,i+.3,t,l,n)},i=(t,n,r,i,a,o,s,c=.85)=>{for(let l of[-1,1])for(let u of[-1,1])Y(e,s,c,o-a,c,t+l*(r/2-.25),a,n+u*(i/2-.25))},a=(t,n,r,i,a,o,s,c)=>{for(let l=1;l<s;l++){let u=t-r/2+r*l/s;Y(e,c,.25,o-a,.24,u,a,n+i/2+.1),Y(e,c,.25,o-a,.24,u,a,n-i/2-.1)}},o=(t,n,r,i,a,o,s,c)=>{for(let l=1;l<s;l++){let u=n-i/2+i*l/s;Y(e,c,.24,o-a,.25,t+r/2+.1,a,u),Y(e,c,.24,o-a,.25,t-r/2-.1,a,u)}},s=(t,n,r,i,a,o,s,c=18)=>{let l=new gl(1,1,a-i,c,1,!1);l.scale(n,1,r),l.translate(o,i+(a-i)/2,s),e.add(l,t)};Y(e,J.glassDark,70,24,44,-87,0,55),r(-87,55,70,44,0,24,5,J.glassSilver),Y(e,J.glassSilver,70.6,.8,44.6,-87,23,55),i(-87,55,70,44,0,24,J.glassSilver,1.1),Y(e,J.glassBlue,26,276,26,-105,24,55),r(-105,55,26,26,24,300,11,J.glassSilver),i(-105,55,26,26,24,300,J.glassSilver,.95),a(-105,55,26,26,24,300,3,J.glassLight),o(-105,55,26,26,24,300,3,J.glassLight),Y(e,J.glassSilver,27.2,.8,27.2,-105,299,55),Y(e,J.glassBlue,20,36,20,-105,300,55),r(-105,55,20,20,300,336,9,J.glassSilver),i(-105,55,20,20,300,336,J.glassSilver,.7),Y(e,J.glassBlue,14,18,14,-105,336,55),r(-105,55,14,14,336,354,6,J.glassSilver),X(e,J.glassSilver,5.2,7,8,-105,354,55,8),d3(e,J.glassSilver,4,17.3,-105,362,55,8),Z(e,J.red,.35,-105,379.45,55,6,4),Y(e,J.glassBlue,26,196,26,-69,24,55),r(-69,55,26,26,24,220,11,J.glassSilver),i(-69,55,26,26,24,220,J.glassSilver,.95),a(-69,55,26,26,24,220,3,J.glassLight),Y(e,J.glassBlue,20,24,20,-69,220,55),r(-69,55,20,20,220,244,8,J.glassSilver),Y(e,J.glassBlue,14,10,14,-69,244,55),X(e,J.glassSilver,4.2,6,3,-69,254,55,8),d3(e,J.glassSilver,4.2,8,-69,257,55,8),Z(e,J.red,.28,-69,264.8,55,6,4),Y(e,J.glassDark,44,14,44,98,0,56),r(98,56,44,44,0,14,4.5,J.glassSilver),i(98,56,44,44,0,14,J.glassSilver,1);let c=284/22;for(let t=0;t<22;t++){let n=t/22,r=(t+1)/22,i=25-11*n,a=25-11*r,o=K/6+1.15*((n+r)/2),s=new gl(a,i,12.939090909090908,3,1,!1);if(s.rotateY(o),s.translate(98,14+(t+.5)*c,56),e.add(s,t%2==0?J.glassBlue:J.glassTeal),t%3==0){let n=new gl(a+.22,a+.22,.5,3,1,!1);n.rotateY(o+.015),n.translate(98,14+(t+1)*c,56),e.add(n,J.glassSilver)}}let l=K/6+1.15,u=new gl(5,10.2,5.5,3,1,!1);u.rotateY(l),u.translate(98,300.75,56),e.add(u,J.glassSilver);let d=new _l(4.2,6.5,3,1);d.rotateY(l),d.translate(98,306.75,56),e.add(d,J.glassSilver),Z(e,J.red,.25,98,309.9,56,6,4),Y(e,J.glassDark,36,12,36,10,0,100),r(10,100,36,36,0,12,4,J.glassSilver),Y(e,J.glassTeal,24,268,24,10,12,100),r(10,100,24,24,12,280,10,J.glassSilver),i(10,100,24,24,12,280,J.glassSilver,.9),a(10,100,24,24,12,280,3,J.glassLight),o(10,100,24,24,12,280,3,J.glassLight);for(let t of[72,152,232])Y(e,J.gold,24.5,.5,24.5,10,t,100);Y(e,J.glassTeal,19,20,19,10,280,100),r(10,100,19,19,280,300,6,J.glassSilver),X(e,J.glassSilver,9.2,9.2,5.5,10,300,100,16),X(e,J.gold,9.65,9.65,.5,10,305.2,100,16),p3(e,J.glassLight,9.2,10,305.5,100,18,8,1.05),E3(e,J.gold,3.4,5.4,10,314.5,100,16),X(e,J.goldLight,.4,1.1,3,10,319.8,100,8),d3(e,J.goldLight,1.15,15,10,322.8,100,8),Y(e,J.glassDark,38,16,38,-125,0,-70),r(-125,-70,38,38,0,16,4,J.glassSilver),i(-125,-70,38,38,0,16,J.glassSilver,1),Y(e,J.glassBlue,30,222,30,-125,16,-70),r(-125,-70,30,30,16,238,11,J.glassSilver),i(-125,-70,30,30,16,238,J.glassSilver,.95),a(-125,-70,30,30,16,238,4,J.glassLight),o(-125,-70,30,30,16,238,4,J.glassLight),Y(e,J.glassBlue,23,26,23,-125,238,-70),r(-125,-70,23,23,238,264,9,J.glassSilver),i(-125,-70,23,23,238,264,J.glassSilver,.75),Y(e,J.glassBlue,15,15,15,-125,264,-70),Y(e,J.glassSilver,8,5,8,-125,279,-70),d3(e,J.glassSilver,5.2,11,-125,284,-70,8),Z(e,J.red,.3,-125,295.2,-70,6,4),Y(e,J.glassDark,54,20,42,92,0,-80),r(92,-80,54,42,0,20,5,J.glassSilver),i(92,-80,54,42,0,20,J.glassSilver,1.1),Y(e,J.glassBlue,36,280,28,92,20,-80),r(92,-80,36,28,20,300,12,J.glassSilver),i(92,-80,36,28,20,300,J.glassSilver,1),a(92,-80,36,28,20,300,4,J.glassLight),o(92,-80,36,28,20,300,3,J.glassLight),Y(e,J.glassBlue,30,22,22,92,300,-80),r(92,-80,30,22,300,322,8,J.glassSilver),Y(e,J.glassBlue,22,14,16,92,322,-80),i(92,-80,22,16,322,336,J.glassSilver,.6),X(e,J.glassSilver,4.2,8,4,92,336,-80,8),d3(e,J.glassSilver,4.2,16,92,340,-80,8),Z(e,J.red,.3,92,356.1,-80,6,4),Y(e,J.glassDark,56,18,30,4,0,-55),r(4,-55,56,30,0,18,4.5,J.glassSilver),i(4,-55,56,30,0,18,J.glassSilver,1),Y(e,J.glassBlue,48,212,22,4,18,-55),r(4,-55,48,22,18,230,11,J.glassSilver),i(4,-55,48,22,18,230,J.glassSilver,.95),a(4,-55,48,22,18,230,5,J.glassLight),o(4,-55,48,22,18,230,3,J.glassLight),Y(e,J.glassBlue,40,24,18,4,230,-55),r(4,-55,40,18,230,254,8,J.glassSilver),Y(e,J.glassBlue,28,8,14,4,254,-55),X(e,J.glassSilver,2.3,5,2,4,262,-55,8),d3(e,J.glassSilver,2.4,4,4,264,-55,8),Z(e,J.red,.25,4,268.1,-55,6,4),Y(e,J.glassDark,40,14,40,-60,0,-100),r(-60,-100,40,40,0,14,4,J.glassSilver),X(e,J.glassBlue,15.5,15.5,266,-60,14,-100,8);for(let t=30;t<280;t+=11.5)X(e,J.glassSilver,15.85,15.85,.45,-60,t,-100,8);Y(e,J.glassBlue,20,40,20,-60,280,-100),r(-60,-100,20,20,280,320,9,J.glassSilver),i(-60,-100,20,20,280,320,J.glassSilver,.7),Y(e,J.glassBlue,14,18,14,-60,320,-100),X(e,J.glassSilver,3.4,5.4,5,-60,338,-100,8),d3(e,J.glassSilver,3.4,9,-60,343,-100,8),Z(e,J.red,.28,-60,352.1,-100,6,4),Y(e,J.glassDark,36,10,28,128,0,-8),r(128,-8,36,28,0,10,4,J.glassSilver),s(J.glassBlue,15,11.5,10,202,128,-8,18);for(let e=22;e<202;e+=12)s(J.glassSilver,15.3,11.78,e,e+.4,128,-8,18);for(let t=0;t<12;t++){let n=t*a3/12,r=128+Math.cos(n)*14.95,i=-8+Math.sin(n)*11.45;Y(e,J.glassLight,.28,192,.22,r,10,i,Math.atan2(Math.cos(n)*11.5,Math.sin(n)*15))}s(J.glassLight,12.5,9.5,202,218,128,-8,18),s(J.glassSilver,12.8,9.78,216.7,217.2,128,-8,18),s(J.glassSilver,8.5,6.5,218,228,128,-8,18),X(e,J.glassSilver,1.9,4.5,4,128,228,-8,10),d3(e,J.glassSilver,2,7,128,232,-8,10),Z(e,J.red,.25,128,239.1,-8,6,4),Y(e,J.glassDark,38,12,30,-20,0,-145),r(-20,-145,38,30,0,12,4,J.glassSilver),Y(e,J.glassBlue,30,68,22,-20,12,-145),r(-20,-145,30,22,12,80,10,J.glassSilver),i(-20,-145,30,22,12,80,J.glassSilver,.85),Y(e,J.glassTeal,24,40,18,-22,80,-145),r(-22,-145,24,18,80,120,8,J.glassSilver),i(-22,-145,24,18,80,120,J.glassSilver,.7),Y(e,J.glassBlue,18,25,14,-24,120,-145),X(e,J.glassSilver,2.5,4.5,4,-24,145,-145,8),d3(e,J.glassSilver,3,9,-24,149,-145,8);for(let t=0;t<8;t++){let n=t*a3/8+.4,r=Math.sin(n)*200*.99,i=-8+Math.cos(n)*175*.99;Y(e,J.glassDark,22,10,14,r,0,i,n),Y(e,J.glassSilver,22.4,.5,14.4,r,9.6,i,n)}}function C6(e,t,n,r,i,a){let o=a.clone();o.rotateY(i),o.translate(t,n,r),e.add(o,J.brick)}function w6(e,t,n,r,i,a=-1,o=null){Y(e,J.brick,r,i,r,t,0,n),Y(e,J.brickDark,r+.9,1.6,r+.9,t,0,n),Y(e,J.brickLight,r+.35,.45,r+.35,t,i-1.4,n),Y(e,J.white,r+.55,.32,r+.55,t,i-.65,n);let s=r*.74,c=r*.62;Y(e,J.brick,s,c,s,t,i,n),Y(e,J.white,s+.45,.3,s+.45,t,i+c-.3,n);let l=r*.85;f3(e,J.roofGreen,s*.66,l,t,i+c,n);let u=i+c+l;Z(e,J.gold,.3,t,u+.15,n,8,6),o?i6(e,o,r*.22,t,u+.5+r*.22,n,.45):X(e,J.goldLight,.06,.12,1.8,t,u+.2,n,6);for(let a=0;a<4;a++){let o=a*K/2;Y(e,J.window,.36,Math.max(1.6,i*.1),.14,t+Math.sin(o)*r*.5,i*.55,n+Math.cos(o)*r*.5,o)}if(a>=0){let o=Math.sin(a),s=Math.cos(a);Q(e,J.white,J.window,r*.34,i*.32,t+o*r*.5,.8,n+s*r*.5,a)}}function T6(e,t,n,r,i,a=null){X(e,J.brick,r*.94,r*1.02,i,t,0,n,12),X(e,J.brickDark,r*1.04,r*1.07,1.7,t,0,n,12),X(e,J.brickLight,r*1.02,r*1.02,.45,t,i-1.3,n,12),X(e,J.white,r*1.04,r*1.04,.32,t,i-.65,n,12),X(e,J.brick,r*.75,r*.79,5,t,i,n,12),X(e,J.white,r*.81,r*.81,.32,t,i+4.7,n,12),d3(e,J.roofGreen,r*.95,8,t,i+5,n,12);let o=i+13;Z(e,J.gold,.34,t,o+.15,n,8,6),a?i6(e,a,r*.32,t,o+.55+r*.32,n,.5):X(e,J.goldLight,.06,.14,2,t,o+.2,n,6);for(let a=0;a<6;a++){let o=a*a3/6;Y(e,J.window,.4,Math.max(1.6,i*.1),.16,t+Math.sin(o)*r*.95,i*.52,n+Math.cos(o)*r*.95,o)}}function E6(e,t,n,r,i,a){let o=new hl(a,24);o.rotateY(i),o.translate(t,n,r),e.add(o,J.whiteWarm);let s=new uf(a+.12,.22,5,24);s.rotateY(i),s.translate(t,n,r),e.add(s,J.goldDark);for(let o=0;o<12;o++){let s=o*a3/12,c=new ml(o%3==0?.24:.13,o%3==0?.62:.38,.1);c.translate(Math.sin(s)*a*.82,Math.cos(s)*a*.82,.07),c.rotateY(i),c.translate(t,n,r),e.add(c,J.iron)}for(let o=0;o<2;o++){let s=o===0?a*.5:a*.79,c=new ml(o===0?.3:.22,s,.1);c.translate(0,s*.35,.09),c.rotateZ(o===0?.8:-.55),c.rotateY(i),c.translate(t,n,r),e.add(c,J.iron)}let c=new hl(a*.14,10);c.translate(0,0,.12),c.rotateY(i),c.translate(t,n,r),e.add(c,J.gold)}function eb(e,t){let n=[[-108.2,-395.2],[-35.5,-325.6],[-14.5,-336.6],[-4.9,-327.2],[-20.2,-311.1],[198.2,-103.1],[221.8,-108],[211.1,-91.5],[327.6,212],[-77.6,263.3],[-286.6,399.4],[-358.3,314.1],[-347.9,242.1],[-226.5,-48.5],[-246.3,-70.1],[-244.1,-100.1],[-207.6,-111.8]],r=new hu;n.forEach(([e,t],n)=>{n===0?r.moveTo(e,-t):r.lineTo(e,-t)}),r.closePath();let i=new sf(r,1);i.rotateX(-K/2),i.translate(0,.055,0),e.add(i,J.plaza);let a=new hu;a.moveTo(-1.08,0),a.lineTo(1.08,0),a.lineTo(1.08,2.55),a.lineTo(0,1.35),a.lineTo(-1.08,2.55),a.closePath();let o=new Ed(a,{depth:.68,bevelEnabled:!1,curveSegments:1});o.translate(0,0,-.34);for(let t=0;t<n.length;t++){let r=n[t],i=n[(t+1)%n.length],a=i[0]-r[0],s=i[1]-r[1],c=Math.sqrt(a*a+s*s),l=Math.atan2(a,s),u=(r[0]+i[0])/2,d=(r[1]+i[1])/2;Y(e,J.brick,5.6,18.2,c,u,0,d,l),Y(e,J.brickDark,5.95,1.7,c,u,0,d,l),Y(e,J.brickLight,6.25,.45,c,u,17.75,d,l),Y(e,J.brickDark,6.15,.25,c,u,10.2,d,l);let f=Math.max(2,Math.round(c/7.2)),p=Math.atan2(-s,a);for(let t=0;t<f;t++){let n=(t+.5)/f;C6(e,r[0]+a*n,18.2,r[1]+s*n,p,o)}let m=s/c,h=-a/c,g=Math.max(1,Math.floor(c/22));for(let t=0;t<g;t++){let n=(t+.5)/g;Y(e,J.brickDark,.46,1.9,.16,r[0]+a*n+m*2.86,9.6,r[1]+s*n+h*2.86,Math.atan2(m,h))}}[[-71.3,-359.9],[24.3,-268.7],[147.7,-151.2],[231.5,-38.4],[292.6,120.7],[255.6,221.1],[86.5,242.5],[-81.7,266],[-224.5,359],[-348.6,325.7],[-316.1,165.9],[-250.4,8.7],[-204.1,-121.9],[-147.7,-282.6]].forEach(([t,n],r)=>{r===0||r===5||r===10?T6(e,t,n,7,27,r===5?J.starGold:null):w6(e,t,n,9.4+r%3*.45,21+r%4*2,-1,r===1||r===8?J.starGold:null)});{let t=205.7,n=-66.7;Y(e,J.brick,14,27,14,t,0,n),Y(e,J.brickDark,14.8,1.8,14.8,t,0,n),Y(e,J.brickLight,14.2,.45,14.2,t,24.8,n),Y(e,J.white,14.5,.45,14.5,t,26.35,n),Q(e,J.white,J.window,5.8,10.4,212.7,.55,n,K/2),Y(e,J.brick,11.5,15,11.5,t,27,n),Y(e,J.white,12.2,.45,12.2,t,41.2,n),Y(e,J.brickLight,12,.35,12,t,27.2,n),E6(e,211.56,34.5,n,K/2,3.15),E6(e,199.83999999999997,34.5,n,-K/2,3.15),E6(e,t,34.5,-60.84,0,3.15),E6(e,t,34.5,-72.56,K,3.15);for(let r of[-1,1])for(let i of[-1,1])Y(e,J.white,1.5,3.2,1.5,t+r*5.2,42,n+i*5.2),d3(e,J.roofGreen,1.05,2.8,t+r*5.2,45.2,n+i*5.2,4);X(e,J.brick,4.9,5.5,7,t,42,n,8),X(e,J.white,5.9,5.9,.35,t,48.5,n,8),d3(e,J.roofGreen,5.4,12,t,49,n,8),X(e,J.gold,.28,.52,4.4,t,61,n,8),i6(e,J.starRed,3.3,t,68.1,n,.7)}Y(e,J.white,26,27,22,20,0,110),Y(e,J.whiteWarm,26.8,.8,22.8,20,0,110),Y(e,J.whiteWarm,26.8,.45,22.8,20,18.6,110),Y(e,J.white,27.2,.5,23.2,20,26.4,110);for(let t of[-8,-2.7,2.7,8])Q(e,J.whiteWarm,J.window,1.8,4.5,20+t,11.5,121);for(let t=0;t<5;t++){let n=t===0,r=n?0:t<=2?t===1?-8:8:t===3?-8:8,i=n||t<=2?0:t===3?-5.3:5.3,a=n?4.3:2.7,o=n?6.2:3.5,s=n?7.4:4.5;X(e,J.white,a*.8,a*.85,o,20+r,27,110+i,8),E3(e,J.gold,a,s,20+r,27+o,110+i,16),Z(e,J.goldLight,.15,20+r,27+o+s+.04,110+i,6,5),x3(e,J.goldLight,20+r,27+o+s+.1,110+i,n?2.4:1.7)}Y(e,J.white,22,22,17,-75,0,150),Y(e,J.whiteWarm,22.7,.7,17.7,-75,0,150),Y(e,J.whiteWarm,22.7,.4,17.7,-75,18.2,150),Y(e,J.white,23,.45,18,-75,21.5,150);for(let t of[-6.5,0,6.5])Q(e,J.whiteWarm,J.window,1.9,4.6,-75+t,8,158.5);for(let t of[[0,0,3.2,5,5.7],[-7,0,2.2,3.4,4.2],[7,0,2.2,3.4,4.2]])X(e,J.white,t[2]*.8,t[2]*.85,t[3],-75+t[0],22,150+t[1],8),E3(e,J.gold,t[2],t[4],-75+t[0],22+t[3],150+t[1],16),Z(e,J.goldLight,.13,-75+t[0],22+t[3]+t[4]+.04,150+t[1],6,5),x3(e,J.goldLight,-75+t[0],22+t[3]+t[4]+.1,150+t[1],1.8);Y(e,J.white,22,24,17,95,0,160),Y(e,J.whiteWarm,22.7,.7,17.7,95,0,160),Y(e,J.whiteWarm,22.7,.4,17.7,95,20,160),Y(e,J.white,23,.45,18,95,23.5,160);for(let t of[-7,-2.3,2.3,7])Q(e,J.whiteWarm,J.window,1.8,4.6,95+t,10,168.5);for(let t=0;t<5;t++){let n=t===0,r=n?0:t===1?-7:t===2?7:t===3?-7:7,i=n||t<3?0:t===3?-4.6:4.6,a=n?3.6:2.3,o=n?5.2:3.2,s=n?6.2:4;X(e,J.white,a*.8,a*.85,o,95+r,24,160+i,8),E3(e,J.gold,a,s,95+r,24+o,160+i,16),Z(e,J.goldLight,.14,95+r,24+o+s+.04,160+i,6,5),x3(e,J.goldLight,95+r,24+o+s+.1,160+i,n?2.2:1.6)}Y(e,J.white,10,22,10,62,0,105),Y(e,J.whiteWarm,10.6,.6,10.6,62,0,105),X(e,J.white,4.8,5.2,14,62,22,105,8),X(e,J.white,4,4.2,12,62,36,105,8),X(e,J.white,3.4,3.5,12,62,48,105,8),X(e,J.white,2.9,3,8,62,60,105,8),X(e,J.white,2.4,2.5,5,62,68,105,8),X(e,J.gold,2.6,2.6,.4,62,72.4,105,8),E3(e,J.gold,3,5.2,62,72.8,105,16),Z(e,J.goldLight,.15,62,78.05,105,6,5),x3(e,J.goldLight,62,78.2,105,4);for(let t of[49,61])for(let n=0;n<8;n++){let r=n*K/4;Y(e,J.window,.4,2.4,.16,62+Math.sin(r)*3.5,t,105+Math.cos(r)*3.5,r)}Y(e,J.ochre,140,20,20,130,0,215),Y(e,J.whiteWarm,140.7,.6,20.7,130,19.5,215),Y(e,J.roofGreen,140.2,.8,20.2,130,20.3,215),Y(e,J.gold,140.4,.22,20.4,130,20.42,215);for(let t=0;t<15;t++){let n=64+t*9.4;Y(e,J.white,.82,19,.45,n-4.7,.8,245.15);for(let t of[4.2,10.4,16.2])b3(e,J.white,J.window,3.7,3.2,n,t,245)}c6(e,J.white,24,4,2.2,130,20.5,244.2),l6(e,J.gold,1.3,130,22.5,246.5);for(let t of[78,182])X(e,J.white,2.4,2.7,3.2,t,21,215,8),E3(e,J.gold,2.5,3.6,t,24.2,215,12);Y(e,J.ochre,70,20,22,175,0,-90),Y(e,J.whiteWarm,70.7,.55,22.7,175,19.5,-90),Y(e,J.roofGreen,70.2,.7,22.2,175,20.2,-90);for(let t=0;t<7;t++)for(let n of[5,12])b3(e,J.white,J.window,3.6,3.4,158+t*9,n,-109);X(e,J.white,8.4,9.4,4.5,175,20.8,-90,16),p3(e,J.roofGreen,9.4,175,25.3,-90,16,6,.86),Z(e,J.gold,.45,175,33.4,-90,8,6),X(e,J.goldLight,.08,.2,3.2,175,33.4,-90,6),Y(e,J.ochre,90,20,30,-110,0,-245),Y(e,J.whiteWarm,90.7,.55,30.7,-110,19.4,-245),_3(e,J.roofGreen,90,30,4.6,-110,20,-245);for(let t=0;t<9;t++)for(let n of[4.5,11.5])b3(e,J.whiteWarm,J.window,3.6,3.3,-145+t*8.8,n,-229);for(let t=0;t<9;t++)Y(e,J.white,.8,19,.4,-149.4+t*8.8,.8,-229.85);let s=(t,n,r,i,a)=>{let o=new hl(1,26);o.scale(t,n,1),o.rotateX(-K/2),o.translate(r,.17,i),e.add(o,a)};s(38,135,-255,45,J.grassDark),s(58,46,25,322,J.grass),s(88,44,-102,-335,J.grassDark),s(46,40,-88,258,J.grass);for(let t=0;t<11;t++)n6(e,-252+t%2*5,-105+t*31,.95,t);for(let t=0;t<7;t++)n6(e,-65+t*26,322,1.05,t+2);for(let t=0;t<7;t++)n6(e,-160+t*30,-334,.95,t+1);for(let t=0;t<4;t++)n6(e,-100+t*13,258,.8,t);n6(e,42,142,1,5),n6(e,44,95,.9,6),n6(e,74,138,.9,7)}function tb(e,t={}){let n=(t.seed===void 0?s3(e):Number(t.seed)>>>0)>>>0,r=c3(n),i=new u3;switch(e){case`saintBasil`:a6(i);break;case`kremlin`:eb(i,r);break;case`gum`:s6(i,r);break;case`historicalMuseum`:u6(i,r);break;case`christSaviour`:d6(i);break;case`bolshoi`:p6(i);break;case`msu`:m6(i,r);break;case`moscowCity`:S6(i,r);break;case`vdnkh`:y6(i,r);break;case`ostankino`:h6(i);break;case`sevenSisters`:_6(i,r,n);break;case`luzhniki`:b6(i,r);break;case`zaryadye`:x6(i,r);break;case`genericChurch`:g6(i,r);break;default:throw Error(`Unknown landmark kind: `+String(e))}let a=i.finish(e);a.userData.kind=e,a.userData.seed=n;let o=t.scale===void 0?1:Number(t.scale),s=Number.isFinite(o)&&o>0?o:1;if(a.userData.unscaledHeight=a.userData.height,a.userData.scale=s,s!==1){let e=a.userData.footprint;a.scale.setScalar(s),a.userData.height=Math.round(a.userData.height*s*100)/100,a.userData.footprint=[Math.round(e[0]*s),Math.round(e[1]*s)]}return a}var nb=120,rb=48,ib=32,ab=160,ob=40,sb=2.4,cb=64,lb=36,ub=64;function db(e,t){let n=e.getAttribute(`position`),r=new Float32Array(n.count*3);for(let e=0;e<n.count;e++)r[e*3]=t[0],r[e*3+1]=t[1],r[e*3+2]=t[2];return e.setAttribute(`color`,new io(r,3)),e}function fb(e){let t=u2(e,!1);return(t||=e[0]).computeBoundingBox(),t.computeBoundingSphere(),t}var pb=null;function mb(){if(pb)return pb;let e=[.16,.18,.19],t=[.3,.32,.33],n=[.56,.44,.24],r=[1,.84,.56],i=[],a=new gl(.27,.43,.5,6);a.translate(0,.25,0),i.push(db(a,e));let o=new gl(.17,.27,.32,6);o.translate(0,.66,0),i.push(db(o,e));let s=new gl(.07,.145,7.6,6);s.translate(0,4.62,0),i.push(db(s,e));let c=new gl(.16,.16,.14,6);c.translate(0,1.25,0),i.push(db(c,n));let l=new gl(.175,.175,.2,6);l.translate(0,5.05,0),i.push(db(l,n));for(let a=-1;a<=1;a+=2){let o=new df(new tu([new V(a*.04,8.3,0),new V(a*.3,8.62,0),new V(a*.85,8.93,0),new V(a*1.5,9.05,0),new V(a*2.3,9.04,0),new V(a*3,8.92,0),new V(a*3.45,8.68,0)]),8,.045,4,!1);i.push(db(o,t));let s=new lf(.235,7,5);s.scale(1,1.4,1),s.translate(a*3.45,8.42,0),i.push(db(s,r));let c=new gl(.1,.3,.22,7);c.translate(a*3.45,8.83,0),i.push(db(c,e));let l=new lf(.07,5,4);l.translate(a*3.45,8.11,0),i.push(db(l,n))}let u=new lf(.11,6,4);u.translate(0,8.5,0),i.push(db(u,n));let d=new _l(.16,.65,6);return d.translate(0,8.85,0),i.push(db(d,n)),pb=fb(i)}var hb=null;function gb(){if(hb)return hb;let e=[.53,.34,.19],t=[.44,.27,.155],n=[.15,.18,.18],r=[];for(let n=0;n<3;n++){let i=new ml(1.85,.055,.125);i.translate(0,.455,-.16+n*.155),r.push(db(i,n%2==0?e:t))}for(let n=0;n<3;n++){let i=new ml(1.85,.115,.05);i.translate(0,.64+n*.155,-.265),r.push(db(i,n%2==0?t:e))}for(let e of[-.76,.76]){let t=new ml(.07,.45,.46);t.translate(e,.225,0),r.push(db(t,n));let i=new ml(.07,.62,.06);i.translate(e,.62,-.265),r.push(db(i,n));let a=new ml(.09,.055,.52);a.translate(e,.61,0),r.push(db(a,n));let o=new ml(.13,.05,.58);o.translate(e,.025,0),r.push(db(o,n))}let i=new ml(1.62,.05,.055);return i.translate(0,.405,0),r.push(db(i,n)),hb=fb(r)}var _b=null;function vb(){if(_b)return _b;let e=[.22,.27,.24],t=[.1,.12,.12],n=[.5,.42,.25],r=[],i=new gl(.27,.31,.12,7);i.translate(0,.1,0),r.push(db(i,t));let a=new gl(.25,.21,.62,7);a.translate(0,.48,0),r.push(db(a,e));let o=new gl(.29,.26,.13,7);o.translate(0,.855,0),r.push(db(o,n));let s=new gl(.205,.205,.03,7);s.translate(0,.93,0),r.push(db(s,t));let c=new uf(.25,.025,4,8);return c.rotateX(Math.PI/2),c.translate(0,.945,0),r.push(db(c,n)),_b=fb(r)}var yb=null;function bb(){if(yb)return yb;let e=[.135,.16,.16],t=[.23,.26,.25],n=[],r=new ml(.095,.98,.095);r.translate(0,.49,0),n.push(db(r,e));let i=new lf(.09,5,4);i.translate(0,1.03,0),n.push(db(i,t));for(let e of[.95,.5]){let r=new gl(.032,.032,sb,5);r.rotateZ(Math.PI/2),r.translate(0,e,0),n.push(db(r,t))}for(let e of[-.8,0,.8]){let r=new ml(.032,.45,.032);r.translate(e,.725,0),n.push(db(r,t))}return yb=fb(n)}var xb=null;function Sb(){if(xb)return xb;let e=[.14,.17,.17],t=[.72,.68,.55],n=[],r=new gl(.17,.2,.12,6);r.translate(0,.06,0),n.push(db(r,e));let i=new gl(.1,.135,.8,6);i.translate(0,.52,0),n.push(db(i,e));let a=new gl(.112,.112,.13,6);a.translate(0,.7,0),n.push(db(a,t));let o=new lf(.115,6,4);return o.translate(0,.95,0),n.push(db(o,e)),xb=fb(n)}var Cb=null;function wb(e){let t=e>>>0||1;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0)/4294967296}function Tb(e,t,n,r){let i=r*r;for(let r=0;r<e.length;r++){let a=e[r].x-t,o=e[r].z-n;if(a*a+o*o<i)return!0}return!1}function Eb(e){let t=0;for(let n=0,r=e.length-1;n<e.length;r=n++)t+=e[r][0]*e[n][1]-e[n][0]*e[r][1];return t*.5}function e8(e,t,n){let r=!1;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n[i][0],s=n[i][1],c=n[a][0],l=n[a][1];s>t!=l>t&&e<(c-o)*(t-s)/(l-s)+o&&(r=!r)}return r}function t8(e,t,n){if(!n||!n.o||n.o.length<3||!e8(e,t,n.o))return!1;if(n.h){for(let r=0;r<n.h.length;r++)if(e8(e,t,n.h[r]))return!1}return!0}function n8(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s,l=c>1e-9?((e-n)*o+(t-r)*s)/c:0;l<0?l=0:l>1&&(l=1);let u=n+o*l-e,d=r+s*l-t;return u*u+d*d}function r8(e,t,n){let r=1/0;for(let i=0,a=n.length-1;i<n.length;a=i++){let o=n8(e,t,n[a][0],n[a][1],n[i][0],n[i][1]);o<r&&(r=o)}return r}function i8(e,t,n){let r=r8(t,n,e.o);if(e.h)for(let i=0;i<e.h.length;i++){let a=r8(t,n,e.h[i]);a<r&&(r=a)}return r}function a8(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n][0]-e[n-1][0],e[n][1]-e[n-1][1]);return t}function o8(e,t,n,r){let i=[],a=0,o=n,s=0,c=0,l=0,u=0,d=!1;for(let n=0;n<e.length-1;n++){let r=e[n][0],f=e[n][1],p=e[n+1][0],m=e[n+1][1],h=p-r,g=m-f,_=Math.hypot(h,g);if(_<.01)continue;let v=h/_,y=g/_;for(d||=(s=v,c=y,!0),l=v,u=y;o<=a+_+1e-6;){let e=Math.max(0,Math.min(1,(o-a)/_));i.push({x:r+h*e,z:f+g*e,ux:v,uz:y}),o+=t}a+=_}if(!d)return i;if(r&&a>1){i.unshift({x:e[0][0],z:e[0][1],ux:s,uz:c});let t=e[e.length-1];i.push({x:t[0],z:t[1],ux:l,uz:u})}return i}function s8(e,t){return(e+64)*4096+(t+64)}function c8(e){let t={cell:ub,buckets:new Map,x1:[],z1:[],x2:[],z2:[],polys:[]},n=e=>{for(let n=0,r=e.length-1;n<e.length;r=n++){let i=e[r][0],a=e[r][1],o=e[n][0],s=e[n][1],c=t.x1.length;t.x1.push(i),t.z1.push(a),t.x2.push(o),t.z2.push(s);let l=Math.floor((Math.min(i,o)-lb)/t.cell),u=Math.floor((Math.max(i,o)+lb)/t.cell),d=Math.floor((Math.min(a,s)-lb)/t.cell),f=Math.floor((Math.max(a,s)+lb)/t.cell);for(let e=l;e<=u;e++)for(let n=d;n<=f;n++){let r=s8(e,n),i=t.buckets.get(r);i||(i=[],t.buckets.set(r,i)),i.push(c)}}};for(let r of e.water||[]){if(!r||!r.o||r.o.length<3)continue;let e=1/0,i=-1/0,a=1/0,o=-1/0;for(let t of r.o)t[0]<e&&(e=t[0]),t[0]>i&&(i=t[0]),t[1]<a&&(a=t[1]),t[1]>o&&(o=t[1]);if(t.polys.push({poly:r,minX:e,maxX:i,minZ:a,maxZ:o}),n(r.o),r.h)for(let e of r.h)e.length>=3&&n(e)}return t}function l8(e,t,n){let r=e.buckets.get(s8(Math.floor(t/e.cell),Math.floor(n/e.cell)));if(!r)return 1/0;let i=1/0;for(let a=0;a<r.length;a++){let o=r[a],s=n8(t,n,e.x1[o],e.z1[o],e.x2[o],e.z2[o]);s<i&&(i=s)}return i}function u8(e,t,n){for(let r=0;r<e.polys.length;r++){let i=e.polys[r];if(!(t<i.minX||t>i.maxX||n<i.minZ||n>i.maxZ)&&t8(t,n,i.poly))return!0}return!1}function d8(e,t,n,r,i,a){let o=[],s=e.roads||[],c=[];for(let e=0;e<s.length;e++){let t=s[e]?.c;typeof t==`number`&&t>=0&&t<=4&&c.push(e)}c.sort((e,t)=>(s[e].c|0)-(s[t].c|0)||a8(s[t].p)-a8(s[e].p));for(let e of c){if(o.length>=nb)break;let c=s[e],l=c.p||[];if(l.length<2)continue;let u=[24,26,28,31,34][Math.max(0,Math.min(4,c.c|0))],d=Math.max(2,c.w||4),f=d>=14,p=d/2+2.2,m=p2(n,r,106496+e),h=o8(l,u,m%997/997*u,!0);for(let s=0;s<h.length&&o.length<nb;s++){let c=h[s],l=f?0:(m>>>11)+s&1?1:-1,u=c.uz,d=-c.ux,g=c.x+u*l*p,_=c.z+d*l*p;if(g<-2||_<-2||g>1026||_>1026||Tb(o,g,_,5))continue;let v=t.heightAt(i+g,a+_),y=Math.atan2(-d,u),b=.92+p2(n,r,110592+e*131+s)%13/13*.14;o.push({x:g,y:v,z:_,rot:y,scale:b})}}return o}function f8(e,t,n,r,i,a,o){let s=[],c=[],l=e.green||[],u=[],d=0;for(let e=0;e<l.length;e++){let t=l[e]?.o;if(!t||t.length<3)continue;let n=Math.abs(Eb(t));n<350||(u.push(e),d+=n)}u.sort((e,t)=>Math.abs(Eb(l[t].o))-Math.abs(Eb(l[e].o)));for(let e of u){if(s.length>=rb)break;let u=l[e],f=Math.abs(Eb(u.o)),p=Math.max(1,Math.min(8,Math.round(rb*f/Math.max(1,d)))),m=1/0,h=-1/0,g=1/0,_=-1/0,v=0,y=0;for(let e of u.o)e[0]<m&&(m=e[0]),e[0]>h&&(h=e[0]),e[1]<g&&(g=e[1]),e[1]>_&&(_=e[1]),v+=e[0],y+=e[1];v/=u.o.length,y/=u.o.length;let b=wb(p2(n,r,172032+e)),x=0;for(let e=0;e<p*40&&x<p&&s.length<rb;e++){let e=m+b()*(h-m),n=g+b()*(_-g);if(!t8(e,n,u)||i8(u,e,n)<9||Tb(s,e,n,7)||Tb(o,e,n,2.5))continue;let r=v-e,l=y-n,d=Math.hypot(r,l)>.5?Math.atan2(r,l):b()*Math.PI*2,f=.92+b()*.16;if(s.push({x:e,y:t.heightAt(i+e,a+n),z:n,rot:d,scale:f}),x++,c.length<ib&&b()<.62){let r=b()<.5?-1:1,o=e+Math.cos(d)*1.55*r,s=n-Math.sin(d)*1.55*r;t8(o,s,u)&&i8(u,o,s)>=1&&!Tb(c,o,s,2)&&c.push({x:o,y:t.heightAt(i+o,a+s),z:s,rot:b()*Math.PI*2,scale:.9+b()*.2})}}}return{benches:s,bins:c}}function p8(e,t,n,r,i,a,o){let s=[],c=[],l=1296,u=e.roads||[],d=(e,n,r)=>{c.length>=ob||Tb(c,e,n,1.2)||c.push({x:e,y:t.heightAt(i+e,a+n),z:n,rot:r,scale:1})};for(let e=0;e<u.length&&!(s.length>=ab);e++){let n=u[e],r=n.p||[];if(r.length<2)continue;let c=Math.max(1.5,n.w||3),f=c/2+1,p=o8(r,sb,0,!1);if(!p.length)continue;let m=s.length,h=0,g=0,_=null,v=0;for(let e=0;e<p.length&&!(s.length>=ab||s.length-m>=cb);e++){let r=p[e],u=r.uz,m=-r.ux,y=r.x-u*f,b=r.z-m*f,x=r.x+u*f,S=r.z+m*f,C=u8(o,y,b)?0:l8(o,y,b),w=u8(o,x,S)?0:l8(o,x,S),T=0;if(n.b===1?(C<=l&&(T|=1),w<=l&&(T|=2)):C<w?C<=l&&(T=1):w<C?w<=l&&(T=2):C<=l&&(T=1),T!==0){let e=Math.atan2(-r.uz,r.ux);T&1&&(Tb(s,y,b,1.4)||s.push({x:y,y:t.heightAt(i+y,a+b),z:b,rot:e,scale:1})),T&2&&(Tb(s,x,S,1.4)||s.push({x,y:t.heightAt(i+x,a+S),z:S,rot:e,scale:1}));let n=T&~h;if(n){let t=c/2+.35;n&1&&d(r.x-u*t,r.z-m*t,e),n&2&&d(r.x+u*t,r.z+m*t,e)}g=T,_=r,v=e}else g=0,_=null;h=T}if(_&&g){let e=_,t=e.uz,n=-e.ux,r=c/2+.35;g&1&&d(e.x-t*r,e.z-n*r,v),g&2&&d(e.x+t*r,e.z+n*r,v)}}return{rails:s,bollards:c}}function m8(e,t,n,r){if(r.length===0)return 0;let i=new nl(n,Cb||=new Cf({vertexColors:!0}),r.length);i.name=t,i.userData.sharedGeometry=!0,i.castShadow=!1,i.receiveShadow=!0;let a=new mi;for(let e=0;e<r.length;e++){let t=r[e];a.position.set(t.x,t.y,t.z),a.rotation.set(0,t.rot,0),a.scale.setScalar(t.scale),a.updateMatrix(),i.setMatrixAt(e,a.matrix)}return i.instanceMatrix.setUsage(gt),i.instanceMatrix.needsUpdate=!0,i.computeBoundingSphere(),e.add(i),1}function h8(e,t,n,r){let i=new hi;i.name=`street_furniture_`+n+`_`+r;let a=n*ly,o=r*ly,s=d8(e,t,n,r,a,o),{benches:c,bins:l}=f8(e,t,n,r,a,o,s),u=[],d=[];if((e.water?.length||0)>0&&(e.roads?.length||0)>0){let i=c8(e);if(i.polys.length>0){let s=p8(e,t,n,r,a,o,i);u=s.rails,d=s.bollards}}let f=0;f+=m8(i,`street_furniture_lamps`,mb(),s),f+=m8(i,`street_furniture_benches`,gb(),c),f+=m8(i,`street_furniture_bins`,vb(),l),f+=m8(i,`street_furniture_railings`,bb(),u),f+=m8(i,`street_furniture_bollards`,Sb(),d);let p={lamps:s.length,benches:c.length,bins:l.length,railingPosts:u.length,bollards:d.length,drawCalls:f};return i.userData.streetFurniture=p,i}function g8(e){e.traverse(e=>{let t=e;t.isInstancedMesh&&t.dispose()}),e.clear(),e.removeFromParent()}var _8=8,v8=4,y8=18,b8=40,x8=3,S8=110,C8=10,w8=12,T8=3,E8=30,ex=512,tx=128,nx=[.5,.36,.64,.25,.75,.15,.85],rx=[14,13,12,10,8,5.5,2,2.5,3.5,0,0,0,0],ix=`тверская.арбат.ленинский проспект.кутузовский проспект.проспект мира.садовая.садовое кольцо.третье транспортное.мкад.московская кольцевая.никольская.мясницкая.сретенка.покровка.пречистенка.остоженка.пятницкая.новый арбат.большая никитская.малая бронная.цветной бульвар.чистопрудный бульвар.покровский бульвар.яузский бульвар.комсомольский проспект.проспект вернадского.ленинградский проспект.волоколамское шоссе.шоссе энтузиастов.рязанский проспект.мичуринский проспект.профсоюзная.бауманская.таганская.земляной вал`.split(`.`),ax=new Map;function ox(e){if(!e)return``;let t=e.replace(/\s+/g,` `).trim();return t.length<3||t.length>80||!/[А-Яа-яЁё]/.test(t)?``:t}function sx(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n][0]-e[n-1][0],e[n][1]-e[n-1][1]);return t}function cx(e,t){let n=0;for(let t=1;t<e.length;t++)n+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]);if(n<.001)return null;let r=n*t,i=0;for(let t=1;t<e.length;t++){let n=e[t-1],a=e[t],o=Math.hypot(a[0]-n[0],a[1]-n[1]);if(i+o>=r){let e=o>1e-6?(r-i)/o:0;return[n[0]+(a[0]-n[0])*e,n[1]+(a[1]-n[1])*e]}i+=o}let a=e[e.length-1];return[a[0],a[1]]}function lx(e){let t=0x811c9dc5;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}function ux(e){let t=e.toLowerCase();for(let e of ix)if(t.includes(e))return!0;return!1}function dx(e){let t=new Map,n=e.roads||[];for(let e of n){let n=ox(e.n);if(!n)continue;let r=e.p;if(!Array.isArray(r)||r.length<2)continue;let i=sx(r);if(!(i>2))continue;let a=Math.max(0,Math.min(12,e.c|0)),o=Number.isFinite(e.w)?Math.max(0,e.w):0,s=t.get(n);s||(s={name:n,roads:[],totalLen:0,bestClass:a,maxWidth:o,score:0},t.set(n,s)),s.roads.push({pts:r,len:i,c:a,w:o}),s.totalLen+=i,a<s.bestClass&&(s.bestClass=a),o>s.maxWidth&&(s.maxWidth=o)}let r=[];for(let e of t.values()){if(e.bestClass>=9)continue;let t=e.bestClass<=4?y8:b8;if(e.totalLen<t)continue;let n=rx[e.bestClass]??0;if(n<=0)continue;let i=Math.min(5,e.totalLen/120),a=Math.min(1.5,e.maxWidth/12),o=ux(e.name)?5:0;e.score=n+i+a+o,r.push(e)}return r.sort((e,t)=>t.score-e.score||(e.name<t.name?-1:+(e.name>t.name))),r}function fx(e,t,n,r){let i=[...e.roads].sort((e,t)=>t.len-e.len||e.c-t.c).slice(0,v8),a=(lx(e.name)^function(e,t){let n=Math.imul(e|0,374761393)^Math.imul(t|0,668265263);return((n=Math.imul(n^n>>>13,0x4bf19f61))^n>>>16)>>>0}(t,n))%nx.length;for(let e of i)for(let t=0;t<nx.length;t++){let n=nx[(a+t)%nx.length],i=cx(e.pts,n);if(!i||i[0]<C8||i[0]>1024-C8||i[1]<C8||i[1]>1024-C8)continue;let o=!0;for(let e of r)if(Math.hypot(e[0]-i[0],e[1]-i[1])<S8){o=!1;break}if(o)return i}return null}function px(e){let t=e.split(` `);if(t.length<2)return null;let n=0,r=1/0,i=0;for(let a=0;a<t.length-1;a++){i+=t[a].length+1;let o=Math.abs(i-e.length/2);o<r&&(r=o,n=a)}return[t.slice(0,n+1).join(` `),t.slice(n+1).join(` `)]}function mx(e,t){let n=t=>{e.font=`700 `+t+`px "Arial", "Helvetica Neue", "Segoe UI", "Liberation Sans", sans-serif`},r=t=>e.measureText(t).width;if(n(56),r(t)<=448)return{lines:[t],size:56};let i=px(t);if(i){n(46);let e=Math.max(r(i[0]),r(i[1])),t=Math.max(28,Math.min(46,Math.floor(20608/Math.max(1,e))));if(n(t),Math.max(r(i[0]),r(i[1]))<=448)return{lines:i,size:t}}n(56);let a=r(t),o=Math.max(18,Math.min(56,Math.floor(25088/Math.max(1,a))));if(n(o),r(t)<=448)return{lines:[t],size:o};let s=t;for(;s.length>1&&r(s+`…`)>448;)s=s.slice(0,-1);return{lines:[s+`…`],size:o}}function hx(e,t,n,r,i,a){let o=Math.min(a,r/2,i/2);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.arcTo(t+r,n,t+r,n+o,o),e.lineTo(t+r,n+i-o),e.arcTo(t+r,n+i,t+r-o,n+i,o),e.lineTo(t+o,n+i),e.arcTo(t,n+i,t,n+i-o,o),e.lineTo(t,n+o),e.arcTo(t,n,t+o,n,o),e.closePath()}function gx(e,t){e.clearRect(0,0,ex,tx),hx(e,8,12,496,104,46),e.fillStyle=`rgba(16, 43, 29, 0.80)`,e.fill(),e.strokeStyle=`rgba(243, 229, 183, 0.38)`,e.lineWidth=2,e.stroke();let{lines:n,size:r}=mx(e,t);if(e.font=`700 `+r+`px "Arial", "Helvetica Neue", "Segoe UI", "Liberation Sans", sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillStyle=`#ffffff`,e.shadowColor=`rgba(0, 0, 0, 0.5)`,e.shadowBlur=5,e.shadowOffsetY=2,n.length===1)e.fillText(n[0],ex/2,66);else{let t=Math.round(r*1.04);e.fillText(n[0],ex/2,tx/2-t/2+1),e.fillText(n[1],ex/2,tx/2+t/2+1)}e.shadowColor=`transparent`,e.shadowBlur=0,e.shadowOffsetY=0}function _x(e){if(typeof document>`u`)return null;let n=document.createElement(`canvas`);n.width=ex,n.height=tx;let r=n.getContext(`2d`);if(!r)return null;gx(r,e);let i=new ul(n);return i.name=`street_label_tex_`+e,i.colorSpace=ft,i.wrapS=t,i.wrapT=t,i.minFilter=c,i.magFilter=o,i.generateMipmaps=!0,i.anisotropy=4,i.needsUpdate=!0,i}function vx(e){let t=ax.get(e);if(t)return t.refs+=1,t;let n=_x(e);if(!n)return null;let r=new os({map:n,transparent:!0,depthTest:!1,depthWrite:!1,sizeAttenuation:!0,toneMapped:!1,fog:!1,opacity:.96});r.name=`street_label_`+e,r.userData.streetLabelName=e;let i={material:r,texture:n,refs:1};return ax.set(e,i),i}function yx(e,t,n,r){let i=new hi;i.name=`street_labels_`+n+`_`+r,i.userData.streetLabels=!0,i.userData.labelCount=0;let a=[];i.userData.labelNames=a;let o=dx(e),s=[],c=n*ly,l=r*ly;for(let e=0;e<o.length&&s.length<_8;e++){let u=o[e],d=fx(u,n,r,s);if(!d)continue;let f=vx(u.name);if(!f)continue;let p=t.heightAt(c+d[0],l+d[1])+x8,m=new bs(f.material);m.name=`street_label_`+u.name,m.position.set(d[0],p,d[1]),m.scale.set(w8,T8,1),m.renderOrder=E8,m.userData.streetLabelName=u.name,i.add(m),s.push(d),a.push(u.name)}return i.userData.labelCount=s.length,i}function bx(e){e&&(e.userData&&e.userData.streetLabelsDisposed||(e.userData.streetLabelsDisposed=!0,e.traverse(e=>{let t=e;if(t.isSprite!==!0)return;let n=t.userData.streetLabelName;if(typeof n!=`string`)return;let r=ax.get(n);r&&(--r.refs,r.refs<=0&&(ax.delete(n),r.material.dispose(),r.texture.dispose()))}),e.clear(),e.removeFromParent()))}var xx=class{root=new hi;tiles=new Map;collision;terrain;manifestTiles=new Map;manifest=null;bounds={minX:-1/0,maxX:1/0,minZ:-1/0,maxZ:1/0};centerX=0;centerZ=0;centerTx=0;centerTz=0;hasManifest=!1;pending=new Map;queue=[];active=0;maxActive=4;viewRadius=2;keepRadius=3;disposed=!1;controllers=new Map;landmarksByTile=new Map;scene;errors=[];totalTileRequests=0;constructor(e,t,n){this.scene=e,this.terrain=t,this.collision=n,this.root.name=`BIKE_MOSCOW_WORLD`,e.add(this.root);for(let e of xy){let[t,n]=_y(e.lat,e.lon),[r,i]=yy(t,n),a=r+`_`+i;this.landmarksByTile.has(a)||this.landmarksByTile.set(a,[]),this.landmarksByTile.get(a).push(e)}}async init(){let e=await fetch(`/world/manifest.json`);if(!e.ok)throw Error(`World manifest unavailable: `+e.status);let t=await e.json();this.manifest=t,this.hasManifest=!0;let n=1/0,r=-1/0,i=1/0,a=-1/0;for(let e of t.tiles){let t=e.tx+`_`+e.tz;this.manifestTiles.set(t,(e.buildings||0)+(e.roads||0)),n=Math.min(n,e.tx),r=Math.max(r,e.tx),i=Math.min(i,e.tz),a=Math.max(a,e.tz)}return Number.isFinite(n)&&(this.bounds={minX:n*ly,maxX:(r+1)*ly,minZ:i*ly,maxZ:(a+1)*ly}),t}async loadSearch(){let e=await fetch(`/world/search.json`);return e.ok?await e.json():{v:1,items:[]}}setActive(e){this.maxActive=Math.max(1,Math.min(8,e|0)),this.pump()}setViewRadius(e){this.viewRadius=Math.max(0,Math.min(4,Math.round(e))),this.keepRadius=Math.min(3,this.viewRadius+1)}requestTile(e,t){if(this.disposed)return Promise.resolve(null);let n=e+`_`+t,r=this.tiles.get(n);if(r)return Promise.resolve(r);let i=this.pending.get(n);if(i)return i;if(this.hasManifest&&!this.manifestTiles.has(n))return Promise.resolve(null);let a,o=new Promise(e=>{a=e});return this.pending.set(n,o),this.queue.push({key:n,tx:e,tz:t,resolve:a}),this.sortQueue(),this.pump(),o}sortQueue(){this.queue.sort((e,t)=>Math.abs(e.tx-this.centerTx)+Math.abs(e.tz-this.centerTz)-(Math.abs(t.tx-this.centerTx)+Math.abs(t.tz-this.centerTz)))}pump(){if(!this.disposed)for(;this.active<this.maxActive&&this.queue.length;){let e=this.queue.shift();if(!(Math.max(Math.abs(e.tx-this.centerTx),Math.abs(e.tz-this.centerTz))<=this.keepRadius+1)){this.pending.delete(e.key),e.resolve(null);continue}let t=new AbortController;this.controllers.set(e.key,t),this.active++,this.fetchTile(e.tx,e.tz,t.signal).then(t=>{this.controllers.delete(e.key),this.pending.delete(e.key),this.disposed?(t&&this.disposeLoadedTile(t),e.resolve(null)):(t&&(Math.max(Math.abs(t.tx-this.centerTx),Math.abs(t.tz-this.centerTz))<=this.keepRadius+1?this.installTile(t):this.disposeLoadedTile(t)),e.resolve(t&&this.tiles.has(e.key)?t:null))}).catch(t=>{this.controllers.delete(e.key),this.pending.delete(e.key),!(t&&t.name===`AbortError`)&&!this.disposed&&this.errors.push(String(t)),e.resolve(null)}).finally(()=>{this.active--,this.disposed||(this.sortQueue(),this.pump())})}}async fetchTile(e,t,n){this.totalTileRequests++;let r=await fetch(`/world/tiles/`+e+`_`+t+`.json`,n?{signal:n}:void 0);if(r.status===404)return null;if(!r.ok)throw Error(`tile `+e+`_`+t+` HTTP `+r.status);let i=await r.json();if(!i||i.v!==1)throw Error(`bad tile `+e+`_`+t);if(this.disposed||Math.max(Math.abs(e-this.centerTx),Math.abs(t-this.centerTz))>this.keepRadius+1)return null;let a=n3(i,this.terrain,e,t);a.group.position.set(e*ly,0,t*ly);let o=e+`_`+t,s,c;try{(s=h8(i,this.terrain,e,t)).children.length?a.group.add(s):s=void 0}catch(n){console.warn(`furniture failed`,e,t,n)}try{(c=yx(i,this.terrain,e,t)).children.length?a.group.add(c):c=void 0}catch(n){console.warn(`labels failed`,e,t,n)}for(let n of this.landmarksByTile.get(o)||[])try{let r=tb(n.kind,{seed:n.seed||1,scale:n.scale||1}),[i,o]=_y(n.lat,n.lon);r.position.set(i-e*ly,this.terrain.heightAt(i,o)-.15,o-t*ly),r.rotation.y=n.heading||0,r.name=`landmark_`+n.id,r.userData.landmarkId=n.id,a.group.add(r)}catch(e){console.warn(`landmark failed`,n.id,e),this.errors.push(`landmark `+n.id+`: `+String(e))}return{key:o,tx:e,tz:t,group:a.group,data:i,stats:a.stats,loadedAt:performance.now(),furniture:s,labels:c,furnitureStats:s?.userData.streetFurniture}}disposeLoadedTile(e){try{e.labels&&bx(e.labels)}catch{}try{e.furniture&&g8(e.furniture)}catch{}i3(e.group)}installTile(e){this.tiles.has(e.key)?this.disposeLoadedTile(e):(this.tiles.set(e.key,e),this.root.add(e.group),this.collision.addTile(e.data,e.tx,e.tz))}updateFocus(e,t){this.centerX=e,this.centerZ=t;let[n,r]=yy(e,t),i=n!==this.centerTx||r!==this.centerTz;if(this.centerTx=n,this.centerTz=r,this.hasManifest){if(i){this.sortQueue();for(let[e,t]of[...this.controllers]){let[i,a]=e.split(`_`).map(Number);Math.max(Math.abs(i-n),Math.abs(a-r))>this.keepRadius+1&&t.abort()}}for(let e=-this.viewRadius;e<=this.viewRadius;e++)for(let t=-this.viewRadius;t<=this.viewRadius;t++){let i=n+t+`_`+(r+e);!this.tiles.has(i)&&!this.pending.has(i)&&this.manifestTiles.has(i)&&this.requestTile(n+t,r+e)}for(let e of[...this.tiles.values()])Math.max(Math.abs(e.tx-n),Math.abs(e.tz-r))>this.keepRadius&&(this.disposeLoadedTile(e),this.tiles.delete(e.key),this.collision.removeTile(e.tx,e.tz));this.pump()}}async ensureLoadedAround(e,t,n=1){this.updateFocus(e,t);let[r,i]=yy(e,t),a=[];for(let e=-n;e<=n;e++)for(let t=-n;t<=n;t++)a.push(this.requestTile(r+t,i+e));await Promise.all(a);for(let e=0;e<60;e++){let e=!0;for(let t=-n;t<=n&&e;t++)for(let a=-n;a<=n;a++){let n=r+a+`_`+(i+t);if(this.manifestTiles.has(n)&&!this.tiles.has(n)){e=!1;break}}if(e)return;await new Promise(e=>setTimeout(e,40))}}getTileAt(e,t){let[n,r]=yy(e,t);return this.tiles.get(n+`_`+r)}getStats(){let e=0,t=0,n=0,r=0;for(let r of this.tiles.values())e+=r.stats.buildingsDrawn,t+=r.stats.trees,n+=r.stats.triangles;return this.root.traverse(e=>{e.userData.landmarkId&&r++}),{loaded:this.tiles.size,pending:this.pending.size,queued:this.queue.length,buildings:e,trees:t,triangles:n,landmarks:r}}fingerprint(){let e=0x811c9dc5,t=0,n=0,r=t=>{e^=t|0,e=Math.imul(e,16777619)>>>0},i=e=>r(Math.round(e*1e3)),a=e=>{for(let t=0;t<e.length;t++)r(e.charCodeAt(t));r(0)},o=[...this.tiles.values()].sort((e,t)=>e.tx-t.tx||e.tz-t.tz);for(let e of o)r(e.tx),r(e.tz),e.group.updateMatrixWorld(!0),e.group.traverse(e=>{a(e.type),a(e.name||``),i(e.position.x),i(e.position.y),i(e.position.z),i(e.quaternion.x),i(e.quaternion.y),i(e.quaternion.z),i(e.quaternion.w),i(e.scale.x),i(e.scale.y),i(e.scale.z);let o=e;if(!o.isMesh)return;t++;let s=o.geometry;if(!s)return;let c=s.attributes||{};for(let e of Object.keys(c).sort()){let t=c[e];if(!t||!t.array)continue;a(e),r(t.itemSize),r(t.count),n+=t.count;let o=t.array;for(let e=0;e<o.length;e++)i(o[e])}if(s.index){let e=s.index.array;r(e.length);for(let t=0;t<e.length;t++)r(e[t])}if(o.isInstancedMesh){r(o.count);let e=o.instanceMatrix.array;for(let t=0;t<e.length;t++)i(e[t])}});return{hash:e.toString(16).padStart(8,`0`),tiles:o.length,meshes:t,vertices:n}}dispose(){if(!this.disposed){this.disposed=!0;for(let e of this.controllers.values())e.abort();this.controllers.clear();for(let e of this.queue)this.pending.delete(e.key),e.resolve(null);this.queue.length=0;for(let e of[...this.tiles.values()])this.disposeLoadedTile(e);this.tiles.clear(),this.collision.tiles.clear(),this.pending.clear(),this.root.removeFromParent()}}};function Sx(e,t,n){return Math.abs(t-e)<=n?t:e+Math.sign(t-e)*n}var Cx=class{state;lastSafe=null;wallContact=0;constructor(e=0,t=0,n=0){this.state={x:e,z:t,yaw:n,speed:0,steer:0,lean:0,distance:0},this.lastSafe={x:e,z:t,yaw:n}}teleport(e,t,n=0){this.state.x=e,this.state.z=t,this.state.yaw=n,this.state.speed=0,this.state.steer=0,this.state.lean=0,this.lastSafe={x:e,z:t,yaw:n},this.wallContact=0}recover(e){let t=this.state,n=e.findNearestFree(t.x,t.z,120,.65);return n?(this.teleport(n[0],n[1],t.yaw),!0):this.lastSafe&&!e.isBlocked(this.lastSafe.x,this.lastSafe.z,.55)?(this.teleport(this.lastSafe.x,this.lastSafe.z,this.lastSafe.yaw),!0):!1}update(e,t,n,r,i){let a=Math.min(.05,Math.max(.001,e)),o=this.state,s=Math.max(0,Math.min(1,t.throttle)),c=-Math.sin(o.yaw),l=-Math.cos(o.yaw),u=r.slopeAt(o.x,o.z,c,l);o.steer+=(Math.max(-1,Math.min(1,t.steer))-o.steer)*Math.min(1,a*8);let d=Math.abs(o.speed);if(t.brake)o.speed=Sx(o.speed,0,uy.braking*a);else if(t.back)o.speed=o.speed>.15?Sx(o.speed,0,uy.braking*.58*a):Math.max(-1.7,o.speed-1.7*a);else if(s>0){if(o.speed<-.1)o.speed=Sx(o.speed,0,uy.braking*.55*a);else{let e=t.sprint?uy.sprintSpeed:uy.maxSpeed,n=1-Math.max(0,o.speed)/(e*1.04),r=uy.acceleration*(t.sprint?1.15:1)*s*(.15+.85*Math.max(0,n));r*=Math.max(.35,1-u*7),o.speed<e&&(o.speed=Math.min(e,o.speed+r*a))}}else{let e=uy.rolling+Math.abs(o.speed)*.03;o.speed=Sx(o.speed,0,e*a)}o.speed-=o.speed*Math.abs(o.speed)*uy.drag*a,o.speed-=u*4.2*a;let f=uy.sprintSpeed*1.12;if(o.speed>f&&(o.speed=Math.max(f,o.speed-4*a)),o.speed<-2.2&&(o.speed=-2.2),t.brake&&Math.abs(o.speed)<uy.braking*a&&(o.speed=0),d>.02||s>0){let e=Math.min(1,Math.abs(o.speed)/2.1)/(1+Math.abs(o.speed)*.045);o.yaw+=o.steer*uy.turnRate*e*a*Math.sign(o.speed||1)}o.yaw=Math.atan2(Math.sin(o.yaw),Math.cos(o.yaw));let p=o.steer*Math.min(1,Math.abs(o.speed)/3.2)*.34;o.lean+=(p-o.lean)*Math.min(1,a*5.5);let m=o.speed*a,h=Math.max(1,Math.ceil(Math.abs(m)/.3)),g=!1,_=0,v=o.x,y=o.z;for(let e=0;e<h;e++){let e=-Math.sin(o.yaw),t=-Math.cos(o.yaw),r=e*o.speed*a/h,s=t*o.speed*a/h,c=o.x+r,l=o.z+s;if(i&&(c<i.minX||c>i.maxX||l<i.minZ||l>i.maxZ)){g=!0,o.speed=0;break}let u=n.slide(o.x,o.z,r,s,uy.radius);u.hit&&(g=!0,o.speed*=.55),o.x=u.x,o.z=u.z}return _=Math.hypot(o.x-v,o.z-y),o.distance+=_,_>.003&&!g&&(this.lastSafe={x:o.x,z:o.z,yaw:o.yaw}),this.wallContact=g?Math.min(1,this.wallContact+a*3):Math.max(0,this.wallContact-a*2),{collided:g,speedKmh:Math.abs(o.speed)*3.6,slope:u,moved:_}}};function wx(e,t,n,r=400){return e.findNearestFree(t,n,r,.65)||[t,n]}var Tx=5.1,Ex=24,e5=.22,t5=.28,n5=class{camera;view=`first`;lookYaw=0;lookPitch=0;bobTime=0;lastLookAt=0;targetDistance=Tx;currentDistance=Tx;heading=0;constructor(){this.camera=new am(72,16/9,.12,9e3),this.camera.rotation.order=`YXZ`}setView(e){this.view=e,this.resetLook()}resetLook(){this.lookYaw=0,this.lookPitch=0,this.lastLookAt=performance.now()}addLook(e,t,n=!1){if(!e&&!t)return;let r=n?.0042:.00215;this.lookYaw-=e*r,this.lookPitch-=t*r,this.lookPitch=Math.max(-1.05,Math.min(.95,this.lookPitch)),this.lookYaw=Math.atan2(Math.sin(this.lookYaw),Math.cos(this.lookYaw)),this.lastLookAt=performance.now()}update(e,t,n,r,i=!0){this.heading=t.yaw;let a=this.camera,o=n.heightAt(t.x,t.z),s=Math.abs(t.speed);i&&s>1&&performance.now()-this.lastLookAt>3800&&(this.lookYaw*=Math.exp(-e*.9),this.lookPitch*=Math.exp(-e*.6)),this.bobTime+=e*(3+s*1.45);let c=s>.4?Math.sin(this.bobTime*2.2)*.014*Math.min(1,s/3):0;if(this.view===`first`){let n=-Math.sin(t.yaw),r=-Math.cos(t.yaw);a.position.set(t.x+n*.28,o+uy.eyeHeight+c,t.z+r*.28),a.rotation.order=`YXZ`,a.rotation.set(this.lookPitch,t.yaw+this.lookYaw,t.lean*t5),a.fov+=(72-a.fov)*Math.min(1,e*4),a.updateProjectionMatrix()}else{let n=t.yaw+this.lookYaw,i=Math.max(-1.05,Math.min(.62,this.lookPitch-.14)),s=Math.cos(i),c=-Math.sin(n)*s,l=Math.sin(i),u=-Math.cos(n)*s,d=t.x,f=o+1.5,p=t.z,m=Tx,h=Tx/Ex;for(let e=1;e<=Ex;e++){let t=h*e;if(r.isInsideBuilding(d-c*t,p-u*t,e5)){m=Math.max(.05,t-h);break}}this.targetDistance=m,m<this.currentDistance?this.currentDistance=m:this.currentDistance+=(m-this.currentDistance)*Math.min(1,e*12),a.position.set(d-c*this.currentDistance,f-l*this.currentDistance,p-u*this.currentDistance),a.lookAt(d,f+.05,p),a.rotateZ(t.lean*t5),a.fov+=(63-a.fov)*Math.min(1,e*4),a.updateProjectionMatrix()}a.updateMatrixWorld()}getHorizontalLook(){let e=this.heading+this.lookYaw;return Math.atan2(Math.sin(e),Math.cos(e))}};function r5(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}var i5=new Set([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Space`]),a5=class{keys=new Set;enabled=!1;lookX=0;lookY=0;pointerLocked=!1;touchSteer=0;touchThrottle=0;touchBrake=!1;touchLookX=0;touchLookY=0;actionHandlers=[];onFirstInteraction;hadLock=!1;suppressLockLossMenu=!1;modalEl=null;canvas;touchMode;onPointerLockChange=()=>{let e=document.pointerLockElement===this.canvas,t=this.pointerLocked;this.pointerLocked=e,e?(this.hadLock=!0,this.onFirstInteraction?.()):(this.clearHeld(),t&&(this.suppressLockLossMenu?(this.suppressLockLossMenu=!1,this.hadLock=!1):this.hadLock&&this.enabled&&!this.isModalOpen()&&(this.hadLock=!1,this.emit(`menu`))))};onMouseMove=e=>{this.pointerLocked&&this.enabled&&(this.lookX+=e.movementX||0,this.lookY+=e.movementY||0)};onKeyDown=e=>{o5(e.target)||(e.code===`Escape`?this.onEscapeKey():this.enabled&&(e.ctrlKey||e.metaKey||e.altKey||(this.isModalOpen()?e.code===`KeyM`&&!e.repeat&&this.isMapModalOpen()&&this.emit(`toggleMap`):(i5.has(e.code)&&e.preventDefault(),e.repeat||(this.keys.add(e.code),e.code===`KeyF`&&this.emit(`toggleView`),e.code===`KeyM`&&this.emit(`toggleMap`),e.code===`KeyR`&&this.emit(`recover`),e.code===`KeyB`&&this.emit(`bell`))))))};onKeyUp=e=>{this.keys.delete(e.code)};onBlur=()=>{this.clearHeld()};onClick=()=>{!this.enabled||this.touchMode||this.isModalOpen()||document.activeElement&&document.activeElement.closest?.(`#ui`)||this.requestLock()};constructor(e){this.canvas=e,this.touchMode=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches,window.addEventListener(`keydown`,this.onKeyDown),window.addEventListener(`keyup`,this.onKeyUp),window.addEventListener(`blur`,this.onBlur),document.addEventListener(`mousemove`,this.onMouseMove),document.addEventListener(`pointerlockchange`,this.onPointerLockChange),e.addEventListener(`click`,this.onClick)}onAction(e){this.actionHandlers.push(e)}emit(e){for(let t of this.actionHandlers)t(e)}isModalOpen(){return this.modalEl||=document.getElementById(`ui-modal`),!!this.modalEl&&!this.modalEl.hidden}isMapModalOpen(){return this.isModalOpen()&&!!this.modalEl?.querySelector(`.map-modal`)}isActive(){return this.enabled&&!this.isModalOpen()}clearHeld(){this.keys.clear(),this.touchSteer=0,this.touchThrottle=0,this.touchBrake=!1,this.lookX=0,this.lookY=0,this.touchLookX=0,this.touchLookY=0}onEscapeKey(){!this.isModalOpen()&&this.enabled&&(this.emit(`menu`),this.exitLock())}requestLock(){if(!(this.touchMode||document.pointerLockElement===this.canvas))try{this.canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}exitLock(){document.pointerLockElement===this.canvas&&(this.suppressLockLossMenu=!0,document.exitPointerLock())}get throttle(){if(!this.isActive())return 0;let e=this.keys.has(`KeyW`)||this.keys.has(`ArrowUp`)?1:0;return this.touchThrottle>0&&(e=Math.max(e,Math.min(1,this.touchThrottle))),e}get reverseOrBrake(){return this.isActive()&&(this.keys.has(`KeyS`)||this.keys.has(`ArrowDown`)||this.touchBrake)}get brake(){return this.isActive()&&(this.keys.has(`Space`)||this.touchBrake)}get sprint(){return this.isActive()&&(this.keys.has(`ShiftLeft`)||this.keys.has(`ShiftRight`))}get steer(){if(!this.isActive())return 0;let e=0;return(this.keys.has(`KeyA`)||this.keys.has(`ArrowLeft`))&&(e+=1),(this.keys.has(`KeyD`)||this.keys.has(`ArrowRight`))&&--e,Math.max(-1,Math.min(1,e+this.touchSteer))}consumeLook(){if(this.isModalOpen())return this.reset(),[0,0];let e=this.lookX+this.touchLookX,t=this.lookY+this.touchLookY;return this.lookX=0,this.lookY=0,this.touchLookX=0,this.touchLookY=0,[e,t]}reset(){this.lookX=0,this.lookY=0,this.touchLookX=0,this.touchLookY=0}dispose(){window.removeEventListener(`keydown`,this.onKeyDown),window.removeEventListener(`keyup`,this.onKeyUp),window.removeEventListener(`blur`,this.onBlur),document.removeEventListener(`mousemove`,this.onMouseMove),document.removeEventListener(`pointerlockchange`,this.onPointerLockChange),this.canvas.removeEventListener(`click`,this.onClick)}};function o5(e){let t=e;if(!t||!t.tagName)return!1;if(t.isContentEditable)return!0;let n=t.tagName;return n===`INPUT`||n===`TEXTAREA`||n===`SELECT`||!!(t.closest&&t.closest(`input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"]`))}var s5=class{centerX;centerZ;elapsed=0;baseAngle=1.14;constructor(e=55.75215,t=37.621){let[n,r]=_y(e,t);this.centerX=n,this.centerZ=r}update(e,t,n){this.elapsed+=e;let r=this.elapsed,i=this.baseAngle+Math.sin(r*.025)*.16+r*.004,a=410+Math.sin(r*.033)*46,o=245+Math.sin(r*.045)*18,s=n.heightAt(this.centerX,this.centerZ);t.position.set(this.centerX+Math.cos(i)*a,s+o,this.centerZ+Math.sin(i)*a),t.up.set(0,1,0),t.lookAt(this.centerX+8,s+26,this.centerZ-24),Math.abs(t.fov-49)>.01&&(t.fov=49,t.updateProjectionMatrix()),t.updateMatrixWorld()}},c5=class{active=!1;t=0;duration=2.6;fromPos=new V;fromQuat=new _n;toPos=new V;toQuat=new _n;fromFov=50;toFov=72;begin(e,t,n,r,i=2.6){this.fromPos.copy(e.position),this.fromQuat.copy(e.quaternion),this.fromFov=e.fov,this.toPos.copy(t),this.toQuat.copy(n),this.toFov=r,this.duration=i,this.t=0,this.active=!0}update(e,t){if(!this.active)return!1;this.t=Math.min(1,this.t+Math.max(0,e)/this.duration);let n=r5(this.t);return t.position.lerpVectors(this.fromPos,this.toPos,n),t.quaternion.copy(this.fromQuat).slerp(this.toQuat,n),t.fov=this.fromFov+(this.toFov-this.fromFov)*n,t.updateProjectionMatrix(),this.t>=1&&(this.active=!1,!0)}cancel(){this.active=!1}},l5={wheelRadius:.34,wheelbase:1.05,handlebarWidth:.7,eyeHeight:uy.eyeHeight,forward:`-Z`},u5=Math.PI*2,d5=l5.wheelRadius,f5=l5.wheelbase,p5=f5/2,m5=d5,h5=new V(0,m5,-p5),g5=new V(0,m5,p5),_5=new V(0,.285,.085),v5=new V(0,.8,.285),y5=new V().subVectors(v5,_5).normalize(),b5=v5.clone().addScaledVector(y5,.16),x5=new V(0,.955,-.285),S5=new V(0,.8,-.34),C5=new V().subVectors(x5,S5).normalize(),w5=new V().subVectors(h5,x5),T5=.17,E5=.068,e7=.12,t7=.052,n7=2.2,r7=.55,i7=.445,a7=.445,o7=.3,s7=.3;function c7(){let e=(e,t,n=0,r={})=>new Sf({color:e,roughness:t,metalness:n,flatShading:!0,...r});return{frame:e(`#1f4a3a`,.48,.35),cream:e(dy.cream,.62,.05),steel:e(`#bfc5c2`,.32,.8),darkSteel:e(`#3e4444`,.45,.65),rubber:e(`#151a19`,.96),leather:e(`#7b4b2d`,.8),gold:e(dy.gold,.3,.75),lamp:e(`#fff6d8`,.2,0,{emissive:new U(`#ffd77a`),emissiveIntensity:1.25}),tailLight:e(`#b43a31`,.4,.1,{emissive:new U(`#9b1f18`),emissiveIntensity:.75}),reflector:e(`#ffb238`,.35,0,{emissive:new U(`#b06c12`),emissiveIntensity:.7}),coat:e(dy.ink,.82),cloth:e(`#e7dac0`,.85),skin:e(`#c68e6d`,.82),hair:e(`#2d231d`,.85),trousers:e(`#2d3a43`,.88),shoes:e(`#6b482c`,.82),glove:e(`#1d2826`,.8),helmet:e(dy.cream,.55,.02)}}function l7(){let e=new hi;e.name=`bike-rig`;let t=c7(),n=new gl(1,1,1,6,1),r=new ml(1,1,1),i=new nf(1,1),a=new V(0,1,0),o=new V;function s(e,t,n,r){o.subVectors(n,t);let i=o.length();i<1e-6?e.visible=!1:(e.visible=!0,e.position.copy(t).addScaledVector(o,.5),e.quaternion.setFromUnitVectors(a,o.multiplyScalar(1/i)),e.scale.set(r,i,r))}function c(e,t,r,i,a){let o=new W(n,a);return e.add(o),s(o,t,r,i),o}function l(e,t,n,i,a,o,s,c){let l=new W(r,c);return l.position.set(t,n,i),l.scale.set(a,o,s),e.add(l),l}function u(e,t,n,r,a,o,s,c){let l=new W(i,c);return l.position.set(t,n,r),l.scale.set(a,o,s),e.add(l),l}let d=new uf(d5-.033,.033,6,26);d.rotateY(Math.PI/2);let f=new uf(.262,.01,4,26);f.rotateY(Math.PI/2);let p=new gl(1,1,1,8,1);p.rotateZ(Math.PI/2);let m=function(e){let t=[];for(let n=0;n<8;n++){let r=new gl(.0034,.0034,e*2-.02,4,1);r.rotateX(n*Math.PI/8),t.push(r)}let n=u2(t);for(let e of t)e.dispose();if(!n)throw Error(`BIKE MOSCOW: spoke merge failed`);return n}(.262);function h(e,n,i){let a=new hi;a.name=i,a.position.copy(n),e.add(a),a.add(new W(d,t.rubber)),a.add(new W(f,t.steel));let o=new W(p,t.darkSteel);o.scale.set(.1,.032,.032),a.add(o),a.add(new W(m,t.steel));for(let e of[1,-1]){let n=new W(r,t.reflector);n.position.set(0,e*.185,0),n.scale.set(.012,.055,.028),a.add(n)}return a}function g(e,n,r,i,a){let o=new uf(.36,.014,4,22,i);o.rotateZ(r),o.rotateY(Math.PI/2);let s=new W(o,t.cream);return s.name=a,s.position.copy(n),e.add(s),s}function _(e,n,r){for(let i of r)for(let r of[-1,1])c(e,new V(r*.058,n.y,n.z),new V(r*.024,n.y+.358*Math.sin(i),n.z-.358*Math.cos(i)),.0045,t.steel)}let v=new hi;v.name=`bike-frame`,e.add(v),c(v,_5,v5,.022,t.frame).name=`seat-tube`,c(v,new V(0,.892,-.307),new V(0,.79,.281),.021,t.frame).name=`top-tube`,c(v,new V(0,.82,-.333),_5,.024,t.frame).name=`down-tube`,c(v,S5,x5,.027,t.cream).name=`head-tube`,c(v,new V(-.045,_5.y,_5.z),new V(.045,_5.y,_5.z),.031,t.frame).name=`bottom-bracket`;for(let e of[-1,1])c(v,new V(e*.036,.29,.1),new V(e*.058,.34,.522),.012,t.frame),c(v,new V(e*.024,.77,.292),new V(e*.058,.34,.522),.01,t.frame);c(v,new V(-.041,.555,.407),new V(.041,.555,.407),.007,t.frame),c(v,v5,b5,.0135,t.steel).name=`seat-post`,l(v,0,.81,.29,.042,.024,.045,t.darkSteel);for(let e of[-1,1])c(v,new V(e*.028,.953,.272),new V(e*.028,.953,.445),.006,t.steel);u(v,0,.979,.397,.097,.034,.112,t.leather).name=`saddle-rear`,u(v,0,.974,.268,.04,.026,.118,t.leather).name=`saddle-nose`,g(v,g5,Math.PI*.22,Math.PI*.78,`rear-fender`),_(v,g5,[Math.PI*.32,Math.PI*.9]);let y=new hi;y.name=`rear-rack`,v.add(y);let b=.775,x=.3,S=.665,C=.086;c(y,new V(-.086,b,x),new V(C,b,x),.0075,t.darkSteel),c(y,new V(-.086,b,S),new V(C,b,S),.0075,t.darkSteel),c(y,new V(-.086,b,x),new V(-.086,b,S),.0075,t.darkSteel),c(y,new V(C,b,x),new V(C,b,S),.0075,t.darkSteel);for(let e of[.385,.475,.565])c(y,new V(-.0774,b,e),new V(C*.9,b,e),.006,t.darkSteel);c(y,new V(0,b,x),new V(0,b,S),.006,t.darkSteel);for(let e of[-1,1])c(y,new V(e*.058,.34,.522),new V(e*.082,b,.645),.007,t.darkSteel),c(y,new V(e*.04,.555,.407),new V(e*.084,b,.32),.006,t.darkSteel);l(y,0,.748,.669,.066,.036,.014,t.tailLight).name=`rear-light`,l(y,0,.766,.667,.084,.008,.025,t.darkSteel),c(v,new V(t7,.377,.085),new V(t7,.383,.525),.0045,t.darkSteel),c(v,new V(t7,.193,.085),new V(t7,.297,.525),.0045,t.darkSteel);let w=h(v,g5,`rear-wheel`),T=new gl(.043,.043,.008,16);T.rotateZ(Math.PI/2);let E=new W(T,t.darkSteel);E.position.x=t7,w.add(E);let D=new uf(.043,.0035,4,18);D.rotateY(Math.PI/2);let O=new W(D,t.steel);O.position.x=t7,w.add(O);let k=new hi;k.name=`bike-steer`,k.position.copy(x5),e.add(k),c(k,new V(0,.02,.007),new V(0,-.155,-.055),.015,t.steel),c(k,new V(-.058,-.173,-.063),new V(.058,-.173,-.063),.022,t.frame).name=`fork-crown`;for(let e of[-1,1])c(k,new V(e*.05,-.175,-.064),new V(e*.055,-.39,-.168),.014,t.frame),c(k,new V(e*.055,-.39,-.168),new V(e*.058,w5.y,w5.z),.012,t.frame),c(k,new V(e*.059,w5.y,w5.z),new V(e*.073,w5.y,w5.z),.014,t.steel);g(k,w5,Math.PI*.06,Math.PI*.66,`front-fender`),_(k,w5,[Math.PI*.18,Math.PI*.64]);let A=h(k,w5,`front-wheel`),ee=new tu([new V(-.35,.145,.02),new V(-.28,.135,-.065),new V(-.14,.13,-.105),new V(0,.13,-.1),new V(.14,.13,-.105),new V(.28,.135,-.065),new V(.35,.145,.02)],!1,`catmullrom`,.5),j=new W(new df(ee,36,.0115,5,!1),t.steel);j.name=`handlebar`,k.add(j);let M=ee.getPointAt(0),N=ee.getPointAt(.13),te=ee.getPointAt(.87),P=ee.getPointAt(1);c(k,M,N,.021,t.leather),c(k,te,P,.021,t.leather),u(k,M.x,M.y,M.z,.022,.022,.022,t.leather),u(k,P.x,P.y,P.z,.022,.022,.022,t.leather);let ne=x5.clone().add(M.clone().add(N).multiplyScalar(.5)),re=x5.clone().add(P.clone().add(te).multiplyScalar(.5));for(let e of[-1,1])c(k,new V(e*.268,.126,-.058),new V(e*.292,.081,-.118),.006,t.steel),c(k,new V(e*.292,.081,-.118),new V(e*.293,.074,-.135),.008,t.darkSteel);c(k,new V(.16,.132,-.099),new V(.16,.151,-.099),.004,t.steel),u(k,.16,.162,-.099,.026,.022,.026,t.gold).name=`bell`,c(k,new V(0,.02,.006),new V(0,.072,-.032),.018,t.steel),c(k,new V(0,.072,-.032),new V(0,.13,-.1),.018,t.steel),c(k,new V(-.036,.13,-.1),new V(.036,.13,-.1),.026,t.darkSteel);let ie=new hi;ie.name=`headlight`,ie.position.set(0,.048,-.17),k.add(ie);let ae=new gl(.03,.033,.06,10);ae.rotateX(Math.PI/2),ie.add(new W(ae,t.gold));let oe=new gl(.027,.027,.006,10);oe.rotateX(Math.PI/2);let se=new W(oe,t.lamp);se.position.z=-.032,ie.add(se),c(k,new V(0,.11,-.1),new V(0,.065,-.152),.007,t.steel);let ce=new hi;ce.name=`crank`,ce.position.copy(_5),e.add(ce);let le=new hi;le.name=`chainring`,le.position.set(t7,0,0),ce.add(le);let ue=new uf(.092,.006,4,24);ue.rotateY(Math.PI/2),le.add(new W(ue,t.gold));let de=new uf(.099,.0028,4,24);de.rotateY(Math.PI/2),le.add(new W(de,t.darkSteel));for(let e=0;e<5;e++){let n=new W(r,t.steel);n.scale.set(.006,.09,.014),n.position.set(0,.046,0),n.rotation.x=e*u5/5+.3,le.add(n)}let fe=new gl(.025,.025,.012,10);fe.rotateZ(Math.PI/2),le.add(new W(fe,t.darkSteel)),c(ce,new V(-.085,0,0),new V(.085,0,0),.01,t.darkSteel),c(ce,new V(E5,0,0),new V(E5,T5,0),.012,t.steel).name=`crank-arm-right`,c(ce,new V(-.068,0,0),new V(-.068,-.17,0),.012,t.steel).name=`crank-arm-left`,u(ce,E5,T5,0,.018,.018,.018,t.darkSteel),u(ce,-.068,-.17,0,.018,.018,.018,t.darkSteel);let pe=new hi;pe.name=`pedal-right`,pe.position.set(e7,T5,0),ce.add(pe);let me=new hi;me.name=`pedal-left`,me.position.set(-.12,-.17,0),ce.add(me);for(let[e,n]of[[pe,1],[me,-1]])l(e,0,0,0,.105,.017,.07,t.darkSteel),l(e,0,.0105,0,.088,.004,.052,t.rubber),l(e,n*.05,.006,0,.01,.006,.05,t.reflector);let he=new hi;he.name=`rider`,e.add(he);let ge=new V(0,1.015,.325),_e=new V(0,1.475,.07),ve=new V(0,1.635,-.015),ye=_e.clone().sub(ge),be=ye.length();ye.normalize();let xe=new _n().setFromUnitVectors(a,ye),Se=new W(new gl(1,.86,1,8,2),t.coat);Se.position.copy(ge).add(_e).multiplyScalar(.5),Se.quaternion.copy(xe),Se.scale.set(.185,be,.115),he.add(Se);let Ce=new W(r,t.cloth);Ce.scale.set(.12,.72,.04),Ce.position.set(0,-.08,-.955),Se.add(Ce);let we=new W(i,t.gold);we.scale.set(.06,.05,.05),we.position.set(.02,.29,-.985),Se.add(we);let Te=new W(new gl(.86,1.12,1,8,1),t.coat);Te.position.copy(ge).addScaledVector(ye,-.06),Te.quaternion.copy(xe),Te.scale.set(.187,.17,.12),he.add(Te),u(he,0,1,.335,.15,.1,.135,t.trousers),c(he,new V(0,1.48,.05),new V(0,1.6,-.01),.043,t.skin);let Ee=new W(new lf(1,12,8),t.skin);Ee.position.copy(ve),Ee.scale.set(.102,.127,.112),he.add(Ee);for(let e of[-1,1]){u(he,e*.099,1.635,-.012,.022,.034,.022,t.skin),u(he,e*.041,1.68,-.12,.013,.016,.008,t.hair);let n=l(he,e*.043,1.704,-.108,.037,.007,.01,t.hair);n.rotation.z=e*.12}u(he,0,1.62,.035,.101,.105,.086,t.hair);let et=new _l(.022,.06,5);et.rotateX(-Math.PI/2);let tt=new W(et,t.skin);tt.position.set(0,1.645,-.123),he.add(tt),l(he,0,1.594,-.115,.036,.006,.01,t.leather);let nt=new W(new lf(1,12,6,0,u5,0,Math.PI*.57),t.helmet);nt.position.set(0,1.652,-.012),nt.scale.set(.114,.12,.124),he.add(nt);let rt=l(he,0,1.705,-.128,.21,.011,.06,t.cloth);rt.rotation.x=.18;for(let[e,n]of[[-.046,1.758],[0,1.769],[.046,1.758]])l(he,e,n,-.02,.013,.005,.145,t.coat);let it=new uf(.082,.035,5,10);it.rotateX(Math.PI/2);let at=new W(it,t.cloth);at.position.set(0,1.542,.026),at.rotation.z=.05,he.add(at),l(he,.1,1.4,.27,.07,.25,.016,t.cloth).rotation.set(-.5,.15,-.2);let ot=[];for(let e of[1,-1]){let r=new V(e*.175,1.47,.075);u(he,r.x,r.y,r.z,.066,.062,.062,t.coat);let i=new W(n,t.coat),a=new W(n,t.coat);he.add(i,a);let o=u(he,0,0,0,.052,.052,.052,t.coat),s=u(he,0,0,0,.044,.05,.045,t.glove);ot.push({side:e,shoulder:r,gripRest:e>0?re:ne,hint:new V(e*.5,-.55,.45),upper:i,fore:a,elbow:o,hand:s})}let st=[];for(let e of[1,-1]){let r=new V(e*.084,1.01,.325),i=new W(n,t.trousers),a=new W(n,t.trousers);he.add(i,a);let o=u(he,0,0,0,.058,.058,.058,t.trousers),s=u(he,0,0,0,.037,.045,.037,t.cloth),c=new hi;c.name=`shoe`,he.add(c),l(c,0,0,-.03,.08,.052,.175,t.shoes),l(c,0,-.032,-.03,.088,.016,.188,t.cream),u(c,0,.002,-.115,.038,.022,.05,t.cream),st.push({side:e,hip:r,thigh:i,shin:a,knee:o,sock:s,shoe:c})}let F=new V,ct=new V,lt=new V,ut=new V,I=new V,dt=new V,ft=new V,L=new _n;function pt(e,t,n,r,i,a){F.subVectors(t,e);let o=F.length();if(o<1e-5){n.copy(e);return}let s=r+i-.001,c=Math.abs(r-i)+.001;o>s&&(o=s),o<c&&(o=c),F.normalize();let l=(r*r-i*i+o*o)/(2*o),u=Math.sqrt(Math.max(0,r*r-l*l));ct.copy(a).addScaledVector(F,-a.dot(F)),ct.lengthSq()<1e-8&&ct.set(0,0,1).addScaledVector(F,-F.z),ct.normalize(),n.copy(e).addScaledVector(F,l).addScaledVector(ct,u)}let mt=0,ht=0,gt=r7,_t=null,vt=0,yt=0;function bt(){L.copy(k.quaternion);for(let e of ot)dt.copy(e.gripRest).sub(x5).applyQuaternion(L).add(x5),dt.y+=.022,pt(e.shoulder,dt,ft,o7,s7,e.hint),s(e.upper,e.shoulder,ft,.047),s(e.fore,ft,dt,.038),e.elbow.position.copy(ft),e.hand.position.copy(dt)}function xt(){ce.rotation.x=gt,pe.rotation.x=-gt,me.rotation.x=-gt;for(let e of st){let t=gt+(e.side===1?0:Math.PI),n=_5.y+T5*Math.cos(t),r=_5.z+T5*Math.sin(t);lt.set(e.side*e7,n+.072,r+.022),e.shoe.position.set(e.side*e7,n+.033,r-.022),e.sock.position.copy(lt),I.set(e.side*.3,.15,-1),pt(e.hip,lt,ut,i7,a7,I),s(e.thigh,e.hip,ut,.052),s(e.shin,ut,lt,.041),e.knee.position.copy(ut)}}return k.quaternion.setFromAxisAngle(C5,mt),xt(),bt(),e.userData.eyeHeight=l5.eyeHeight,e.userData.wheelRadius=d5,e.userData.wheelbase=f5,e.userData.handlebarWidth=l5.handlebarWidth,e.userData.seatHeight=b5.y,e.userData.crankLength=T5,e.userData.gearRatio=n7,e.userData.forward=l5.forward,e.userData.rider={eyeHeight:uy.eyeHeight,visible:!0},e.traverse(e=>{let t=e;t.isMesh&&(t.castShadow=!0,t.receiveShadow=!0)}),{root:e,setSteer:function(e){mt=Number.isFinite(e)?e:0,k.quaternion.setFromAxisAngle(C5,mt),bt()},setWheelSpin:function(e){ht=Number.isFinite(e)?e:0;let t=-ht/d5;A.rotation.x=t,w.rotation.x=t},setPedaling:function(e,t){vt=gn.clamp(Number.isFinite(e)?e:0,0,1),yt=Number.isFinite(t)?Math.max(0,t):0;let n=typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now(),r=1/60;if(_t!==null&&(r=Math.min(.1,Math.max(1/120,(n-_t)/1e3))),_t=n,vt<=.01)return;let i=gn.clamp(yt/(u5*d5)/n7,.55,2.4);(gt+=i*u5*r*(.4+.6*vt))>u5*100&&(gt%=u5),xt()},setVisibleRider:function(t){he.visible=t,e.userData.rider&&(e.userData.rider.visible=t)},dispose:function(){let t=new Set,n=new Set;e.traverse(e=>{let r=e;if(!r.isMesh)return;t.add(r.geometry);let i=r.material;Array.isArray(i)?i.forEach(e=>n.add(e)):n.add(i)}),t.forEach(e=>e.dispose()),n.forEach(e=>e.dispose())}}}var u7=e=>Number.parseInt(e.replace(`#`,``),16),d7={afternoon:{zenith:u7(dy.skyTop),horizon:u7(dy.skyHorizon),haze:u7(dy.fog),sun:u7(dy.sun),cloud:0xfff4e2,cloudShadow:0xb3c5d6,sunDirection:new V(-.86,.42,.29).normalize(),sunIntensity:1,cloudCoverage:.47,cloudSpeed:.007,hazeStrength:.55,starVisibility:0},golden:{zenith:4156316,horizon:0xffc079,haze:0xe8c6a8,sun:0xffd08a,cloud:0xffddba,cloudShadow:0xb08a86,sunDirection:new V(-.94,.18,.3).normalize(),sunIntensity:1.25,cloudCoverage:.5,cloudSpeed:.006,hazeStrength:.5,starVisibility:0},night:{zenith:530992,horizon:3228509,haze:3886179,sun:0xbcd2f4,cloud:0x9bb0ca,cloudShadow:1386044,sunDirection:new V(.42,.52,-.42).normalize(),sunIntensity:.45,cloudCoverage:.36,cloudSpeed:.004,hazeStrength:.42,starVisibility:1}},f7=`

varying vec3 vSkyDirection;

void main() {
  // The unit sphere is centred on the camera and only uniformly scaled, so
  // the local position doubles as the world-space view direction.
  vSkyDirection = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

`,p7=`

uniform float time;
uniform vec3 sunDirection;
uniform vec3 zenithColor;
uniform vec3 horizonColor;
uniform vec3 hazeColor;
uniform vec3 sunColor;
uniform vec3 cloudColor;
uniform vec3 cloudShadow;
uniform float cloudCoverage;
uniform float cloudScale;
uniform float cloudSpeed;
uniform float sunIntensity;
uniform float hazeStrength;
uniform float starVisibility;

varying vec3 vSkyDirection;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    sum += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(17.1, 9.3);
    amp *= 0.5;
  }
  return sum;
}

float starField(vec3 dir) {
  vec2 sph = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0)));
  vec2 uv = sph * vec2(30.0, 42.0);
  vec2 cell = floor(uv);
  vec2 f = fract(uv) - 0.5;
  float rnd = hash21(cell + 0.37);
  vec2 offset = vec2(hash21(cell + 13.7), hash21(cell + 27.1)) - 0.5;
  float d = length(f - offset * 0.7);
  float star = pow(clamp(1.0 - d * 12.0, 0.0, 1.0), 3.0) * step(0.90, rnd);
  float twinkle = 0.72 + 0.28 * sin(time * (1.1 + rnd * 2.6) + rnd * 51.0);
  return star * twinkle * (0.45 + 0.55 * rnd);
}

void main() {
  vec3 dir = normalize(vSkyDirection);
  float h = dir.y;

  // Horizon peach -> zenith blue, with a little extra blue overhead.
  float up = max(h, 0.0);
  float zenithMix = pow(smoothstep(0.0, 1.0, up), 0.55);
  vec3 sky = mix(horizonColor, zenithColor, zenithMix);

  // Soft atmospheric haze band hugging the horizon.
  float haze = exp(-up * 6.5) * hazeStrength;
  sky = mix(sky, hazeColor, clamp(haze, 0.0, 1.0));

  // Low afternoon sun: wide warm scattering + tight glow + disc.
  float sunDot = max(dot(dir, sunDirection), 0.0);
  float sunUp = smoothstep(-0.015, 0.05, h);
  float glowWide = pow(sunDot, 5.0) * 0.16;
  float glowMid = pow(sunDot, 28.0) * 0.22;
  float glowTight = pow(sunDot, 180.0) * 0.50;
  sky += sunColor * (glowWide + glowMid + glowTight) * sunIntensity * sunUp;
  float sunDisc = smoothstep(0.99975, 0.99992, sunDot) * sunUp;
  sky += sunColor * sunDisc * (2.4 * sunIntensity + 0.5);

  // FBM cloud wisps on a flat layer projected onto the dome.
  float cloudAlpha = 0.0;
  if (h > 0.002) {
    vec2 wind = vec2(time * cloudSpeed, time * cloudSpeed * 0.35);
    vec2 plane = dir.xz / (h + 0.16);
    plane = plane * cloudScale + wind;
    float shape = fbm(plane) * 0.82 + valueNoise(plane * 5.3 + vec2(7.3, 1.9) + wind * 2.0) * 0.18;
    float threshold = 1.0 - cloudCoverage;
    float density = smoothstep(threshold, threshold + 0.24, shape);
    float horizonFade = smoothstep(0.0, 0.18, h);
    cloudAlpha = density * horizonFade * 0.82;

    vec3 cloudTint = mix(cloudShadow, cloudColor, smoothstep(0.15, 0.95, density));
    cloudTint += sunColor * pow(sunDot, 12.0) * 0.35 * sunIntensity;
    sky = mix(sky, cloudTint, cloudAlpha);
  }

  // Stars are only evaluated for the night preset (uniform branch = free by day).
  if (starVisibility > 0.001 && h > 0.0) {
    sky += vec3(0.82, 0.88, 1.0) * starField(dir) * starVisibility * (1.0 - cloudAlpha * 0.8);
  }

  // Below the horizon ease toward a darker haze instead of a hard seam.
  float below = 1.0 - smoothstep(-0.25, 0.0, h);
  sky = mix(sky, horizonColor * 0.82, below);

  gl_FragColor = vec4(sky, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}

`;function m7(e,t){let n=new lf(1,48,24),r={time:{value:0},sunDirection:{value:d7.afternoon.sunDirection.clone()},zenithColor:{value:new U(d7.afternoon.zenith)},horizonColor:{value:new U(d7.afternoon.horizon)},hazeColor:{value:new U(d7.afternoon.haze)},sunColor:{value:new U(d7.afternoon.sun)},cloudColor:{value:new U(d7.afternoon.cloud)},cloudShadow:{value:new U(d7.afternoon.cloudShadow)},cloudCoverage:{value:d7.afternoon.cloudCoverage},cloudScale:{value:1.45},cloudSpeed:{value:d7.afternoon.cloudSpeed},sunIntensity:{value:d7.afternoon.sunIntensity},hazeStrength:{value:d7.afternoon.hazeStrength},starVisibility:{value:d7.afternoon.starVisibility}},i=new bf({uniforms:r,vertexShader:f7,fragmentShader:p7,side:1,depthTest:!1,depthWrite:!1,fog:!1,toneMapped:!0});i.name=`BikeMoscowSky`;let a=new W(n,i);a.name=`BikeMoscowSky`,a.renderOrder=-1e3,a.frustumCulled=!1,a.matrixAutoUpdate=!0,a.scale.setScalar(2e3),e.add(a);let o=!1,s=`afternoon`,c=e=>{let t=d7[e];t&&(s=e,i.userData.preset=e,r.zenithColor.value.setHex(t.zenith),r.horizonColor.value.setHex(t.horizon),r.hazeColor.value.setHex(t.haze),r.sunColor.value.setHex(t.sun),r.cloudColor.value.setHex(t.cloud),r.cloudShadow.value.setHex(t.cloudShadow),r.sunDirection.value.copy(t.sunDirection),r.sunIntensity.value=t.sunIntensity,r.cloudCoverage.value=t.cloudCoverage,r.cloudSpeed.value=t.cloudSpeed,r.hazeStrength.value=t.hazeStrength,r.starVisibility.value=t.starVisibility)};return c(s),{mesh:a,uniforms:r,update:(e,t)=>{if(o)return;a.position.copy(t.position);let n=t.far;a.scale.setScalar(Number.isFinite(n)&&n>0?n*.94:2e3),Number.isFinite(e)&&e>0&&(r.time.value+=e)},setPreset:c,dispose:()=>{o||(o=!0,e.remove(a),n.dispose(),i.dispose())}}}var h7=[`afternoon`,`golden`,`night`],g7=120,_7=600,v7=1,y7=800,b7={afternoon:{sunLightScale:2.8,hemiSky:0xbcd4e8,hemiGround:7038034,hemiIntensity:1,ambientColor:0xc5d5e3,ambientIntensity:.14,exposure:1,fogDensity:42e-5,shadowMapSize:2048,shadowBias:-35e-5,shadowNormalBias:.22},golden:{sunLightScale:2.4,hemiSky:0xffc999,hemiGround:6966586,hemiIntensity:.78,ambientColor:0xffc896,ambientIntensity:.12,exposure:1.05,fogDensity:52e-5,shadowMapSize:1024,shadowBias:-7e-4,shadowNormalBias:.4},night:{sunLightScale:1.6,hemiSky:5335958,hemiGround:1581102,hemiIntensity:.46,ambientColor:9415120,ambientIntensity:.1,exposure:.82,fogDensity:62e-5,shadowMapSize:512,shadowBias:-.0011,shadowNormalBias:.6}},x7=class{sun;hemi;ambient;sky;fog;sunDirection=new V(0,1,0);preset=`afternoon`;scene;renderer;previousFog;previousExposure;previousShadowEnabled;previousShadowType;focusX=0;focusZ=0;focusY=0;disposed=!1;constructor(e,t){this.scene=e,this.renderer=t,this.previousFog=e.fog??null,this.previousExposure=t.toneMappingExposure,this.previousShadowEnabled=t.shadowMap.enabled,this.previousShadowType=t.shadowMap.type,this.sky=m7(e,t),this.sun=new cm(0xffffff,1),this.sun.name=`BikeMoscowSun`,this.sun.castShadow=!0;let n=this.sun.shadow.camera;n.left=-120,n.right=g7,n.top=g7,n.bottom=-120,n.near=v7,n.far=y7,n.updateProjectionMatrix(),this.sun.shadow.mapSize.set(2048,2048),this.sun.target.position.set(0,0,0),e.add(this.sun),e.add(this.sun.target),this.hemi=new bp(0xffffff,4473924,1),this.hemi.name=`BikeMoscowHemisphere`,e.add(this.hemi),this.ambient=new lm(0xffffff,.14),this.ambient.name=`BikeMoscowAmbient`,e.add(this.ambient),this.fog=new Ci(0xcfdad9,42e-5),this.fog.name=`BikeMoscowFog`,e.fog=this.fog,t.shadowMap.enabled=!0,t.shadowMap.type=1,this.applyPreset(`afternoon`)}applyPreset(e){let t=b7[e];if(this.disposed||!t)return;this.preset=e,this.sky.setPreset?.(e),c4(t3(),e);let n=this.sky.uniforms,r=n.sunColor?.value;r&&this.sun.color.copy(r);let i=n.sunDirection?.value;i&&this.sunDirection.copy(i).normalize();let a=n.sunIntensity?.value;this.sun.intensity=(typeof a==`number`?a:1)*t.sunLightScale,this.hemi.color.setHex(t.hemiSky),this.hemi.groundColor.setHex(t.hemiGround),this.hemi.intensity=t.hemiIntensity,this.ambient.color.setHex(t.ambientColor),this.ambient.intensity=t.ambientIntensity;let o=n.hazeColor?.value;o&&this.fog.color.copy(o),this.fog.density=t.fogDensity,this.renderer.toneMappingExposure=t.exposure;let s=this.sun.shadow;s.mapSize.set(t.shadowMapSize,t.shadowMapSize),s.map&&=(s.map.dispose(),null),s.bias=t.shadowBias,s.normalBias=t.shadowNormalBias,s.needsUpdate=!0,this.renderer.shadowMap.needsUpdate=!0,this.placeSun()}cycle(){if(this.disposed)return this.preset;let e=h7[(h7.indexOf(this.preset)+1)%h7.length];return this.applyPreset(e),this.preset}update(e,t){this.disposed||this.sky.update(e,t)}setShadowFocus(e,t,n=this.focusY){this.disposed||Number.isFinite(e)&&Number.isFinite(t)&&Number.isFinite(n)&&(e!==this.focusX||t!==this.focusZ||n!==this.focusY)&&(this.focusX=e,this.focusZ=t,this.focusY=n,this.placeSun())}dispose(){this.disposed||(this.disposed=!0,this.scene.remove(this.sun),this.scene.remove(this.sun.target),this.scene.remove(this.hemi),this.scene.remove(this.ambient),this.sun.shadow.dispose(),this.sky.dispose(),this.scene.fog===this.fog&&(this.scene.fog=this.previousFog),this.renderer.toneMappingExposure=this.previousExposure,this.renderer.shadowMap.enabled=this.previousShadowEnabled,this.renderer.shadowMap.type=this.previousShadowType,this.renderer.shadowMap.needsUpdate=!0)}placeSun(){let e=this.sunDirection;this.sun.target.position.set(this.focusX,this.focusY,this.focusZ),this.sun.position.set(this.focusX+e.x*_7,this.focusY+e.y*_7,this.focusZ+e.z*_7),this.sun.target.updateMatrixWorld()}},S7=11,C7=.84,w7=1e-4,T7=Math.PI*2;function E7(e,t,n){return e<t?t:e>n?n:e}function e9(e){return typeof e==`number`&&Number.isFinite(e)}function t9(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function n9(e){try{e.disconnect()}catch{}}function r9(){if(typeof window>`u`)return null;try{let e=globalThis;if(typeof e.AudioContext==`function`)return e.AudioContext;if(typeof e.webkitAudioContext==`function`)return e.webkitAudioContext}catch{}return null}var i9=class{ctx=null;graph=null;nodes=new Set;sources=new Set;muted=!1;disposed=!1;starting=null;controlTimer=null;nextBirdAt=0;nextBellWallAt=-1/0;speed=0;sprinting=!1;appliedSpeed=NaN;appliedSprinting=!1;gestureHooked=!1;onUserGesture=()=>{let e=this.ctx;e&&!this.disposed&&e.state!==`running`&&e.state!==`closed`&&this.nudgeResume(e)};constructor(){}async start(){if(!this.disposed)try{if(this.ctx){if(this.ctx.state===`closed`)this.shutdownAudio();else{await this.tryResume(this.ctx);return}}if(this.starting){await this.starting;return}let e=this.initialize();this.starting=e;try{await e}finally{this.starting===e&&(this.starting=null)}}catch{}}async initialize(){if(this.disposed||this.ctx)return;let e=this.openContext();if(e){this.ctx=e;try{this.buildGraph(e)}catch{this.shutdownAudio();return}this.startControl(),this.hookGestures(),await this.tryResume(e),this.disposed||this.ctx!==e||(this.applyRideTargets(e.currentTime,!0),this.pump())}}openContext(){let e=r9();if(!e)return null;try{return new e({latencyHint:`interactive`})}catch{}try{return new e}catch{return null}}async tryResume(e){if(e.state!==`running`&&e.state!==`closed`)try{let t=e.resume();t&&typeof t.then==`function`&&await Promise.race([Promise.resolve(t).catch(()=>void 0),new Promise(e=>{setTimeout(e,300)})])}catch{}}nudgeResume(e){try{let t=e.resume();t&&typeof t.catch==`function`&&t.catch(()=>void 0)}catch{}}startControl(){this.controlTimer===null&&(this.controlTimer=setInterval(()=>this.pump(),100))}hookGestures(){if(!(this.gestureHooked||typeof window>`u`)){this.gestureHooked=!0;try{window.addEventListener(`pointerdown`,this.onUserGesture,{passive:!0}),window.addEventListener(`keydown`,this.onUserGesture),window.addEventListener(`touchstart`,this.onUserGesture,{passive:!0})}catch{}}}unhookGestures(){if(this.gestureHooked){this.gestureHooked=!1;try{window.removeEventListener(`pointerdown`,this.onUserGesture),window.removeEventListener(`keydown`,this.onUserGesture),window.removeEventListener(`touchstart`,this.onUserGesture)}catch{}}}trackNode(e){return this.nodes.add(e),e}trackSource(e){return this.nodes.add(e),this.sources.add(e),e}releaseVoice(e,t){this.sources.delete(t);for(let t of e)this.nodes.delete(t),n9(t)}buildGraph(e){let t=e.currentTime,n=this.trackNode(e.createGain());n.gain.value=this.muted?0:C7,n.connect(e.destination);let r=this.makeWhiteNoise(e,4.3,5370206),i=this.makePinkNoise(e,5.2,0xa11ce5),a=this.trackSource(e.createBufferSource());a.buffer=i,a.loop=!0;let o=this.trackNode(e.createBiquadFilter());o.type=`lowpass`,o.frequency.value=430,o.Q.value=.35;let s=this.trackNode(e.createGain());s.gain.value=.115,a.connect(o),o.connect(s),s.connect(n);let c=this.trackSource(e.createBufferSource());c.buffer=r,c.loop=!0;let l=this.trackNode(e.createBiquadFilter());l.type=`lowpass`,l.frequency.value=88,l.Q.value=.6;let u=this.trackNode(e.createGain());u.gain.value=.19,c.connect(l),l.connect(u),u.connect(n);let d=this.trackSource(e.createOscillator());d.type=`sine`,d.frequency.value=.047;let f=this.trackNode(e.createGain());f.gain.value=.014,d.connect(f),f.connect(s.gain);let p=this.trackNode(e.createGain());p.gain.value=.02,d.connect(p),p.connect(u.gain);let m=this.trackSource(e.createBufferSource());m.buffer=r,m.loop=!0;let h=this.trackNode(e.createBiquadFilter());h.type=`bandpass`,h.frequency.value=320,h.Q.value=.55;let g=this.trackNode(e.createGain());g.gain.value=.006,m.connect(h),h.connect(g),g.connect(n);let _=this.trackSource(e.createBufferSource());_.buffer=r,_.loop=!0;let v=this.trackNode(e.createBiquadFilter());v.type=`bandpass`,v.frequency.value=1500,v.Q.value=.75;let y=this.trackNode(e.createGain());y.gain.value=0,_.connect(v),v.connect(y),y.connect(n);let b=this.makeTickBuffer(e),x=this.trackSource(e.createBufferSource());x.buffer=b.buffer,x.loop=!0;let S=this.trackNode(e.createGain());S.gain.value=0,x.connect(S),S.connect(n);let C=this.trackSource(e.createBufferSource());C.buffer=i,C.loop=!0;let w=this.trackNode(e.createBiquadFilter());w.type=`bandpass`,w.frequency.value=1150,w.Q.value=1.6;let T=this.trackNode(e.createGain());T.gain.value=0,C.connect(w),w.connect(T),T.connect(n),this.graph={master:n,windGain:g,windFilter:h,tireGain:y,tireFilter:v,tickGain:S,tickSource:x,tickBaseRate:b.baseRate,whirrGain:T,whirrFilter:w};let E=this.rideTargets();g.gain.value=E.windGain,h.frequency.value=E.windFrequency,y.gain.value=E.tireGain,v.frequency.value=E.tireFrequency,S.gain.value=E.tickGain,x.playbackRate.value=E.tickRate/b.baseRate,T.gain.value=E.whirrGain,w.frequency.value=E.whirrFrequency,a.start(t,0),c.start(t,.6),d.start(t),m.start(t,1.35),_.start(t,.7),x.start(t,0),C.start(t,1.1)}makeWhiteNoise(e,t,n){let r=e.sampleRate,i=Math.max(1,Math.floor(r*t)),a=e.createBuffer(1,i,r),o=a.getChannelData(0),s=t9(n),c=1e-4;for(let e=0;e<i;e+=1){let t=s()*2-1;o[e]=t;let n=t<0?-t:t;n>c&&(c=n)}let l=.9/c;for(let e=0;e<i;e+=1)o[e]*=l;return a}makePinkNoise(e,t,n){let r=e.sampleRate,i=Math.max(1,Math.floor(r*t)),a=e.createBuffer(1,i,r),o=a.getChannelData(0),s=t9(n),c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=e=>{c=.99886*c+e*.0555179,l=.99332*l+e*.0750759,u=.969*u+e*.153852,d=.8665*d+e*.3104856,f=.55*f+e*.5329522,p=-.7616*p-e*.016898;let t=c+l+u+d+f+p+m+e*.5362;return m=e*.115926,t};for(let e=0;e<i;e+=1)h(s()*2-1);let g=1e-4;for(let e=0;e<i;e+=1){let t=h(s()*2-1);o[e]=t;let n=t<0?-t:t;n>g&&(g=n)}let _=.9/g;for(let e=0;e<i;e+=1)o[e]*=_;return a}makeTickBuffer(e){let t=e.sampleRate,n=Math.max(1,Math.round(t/60)),r=n*60,i=e.createBuffer(1,r,t),a=i.getChannelData(0),o=t9(508359),s=Math.min(n,Math.ceil(t*.02));for(let e=0;e<60;e+=1){let i=e*n,c=2500+o()*1100,l=c*(1.55+o()*.2),u=.0011+o()*9e-4,d=.55+o()*.3;for(let e=0;e<s;e+=1){let n=e/t,s=Math.min(1,n/15e-5)*Math.exp(-n/u),f=(o()*2-1)*.08,p=(Math.sin(T7*c*n)*.65+Math.sin(T7*l*n+.4)*.25+f)*s*d,m=i+e;m<r&&(a[m]+=p)}}let c=1e-4;for(let e=0;e<r;e+=1){let t=a[e]<0?-a[e]:a[e];t>c&&(c=t)}let l=.8/c;for(let e=0;e<r;e+=1)a[e]*=l;return{buffer:i,baseRate:t/n}}setRiding(e,t=!1){this.disposed||(this.speed=e9(e)?E7(e,0,30):0,this.sprinting=!!t)}rideTargets(){let e=E7(e9(this.speed)?this.speed:0,0,30),t=E7(e/S7,0,1),n=this.sprinting&&e>.05?1:0;return{windGain:Math.min(.3,.006+.26*t**1.35*(n?1.12:1)),windFrequency:320+900*t+(n?90:0),tireGain:.065*t**1.15,tireFrequency:1500+600*t,tickGain:.095*t**.85*(n?1.06:1),tickRate:E7(4+e*7,1,90),whirrGain:.032*t**1.05,whirrFrequency:1150+550*t}}applyRideTargets(e,t){let n=this.graph;if(!n||!t&&Math.abs(this.speed-this.appliedSpeed)<.01&&this.sprinting===this.appliedSprinting)return;this.appliedSpeed=this.speed,this.appliedSprinting=this.sprinting;let r=this.rideTargets();this.glide(n.windGain.gain,r.windGain,e,.22),this.glide(n.windFilter.frequency,r.windFrequency,e,.28),this.glide(n.tireGain.gain,r.tireGain,e,.22),this.glide(n.tireFilter.frequency,r.tireFrequency,e,.28),this.glide(n.tickGain.gain,r.tickGain,e,.16),this.glide(n.tickSource.playbackRate,r.tickRate/n.tickBaseRate,e,.16),this.glide(n.whirrGain.gain,r.whirrGain,e,.22),this.glide(n.whirrFilter.frequency,r.whirrFrequency,e,.28)}glide(e,t,n,r){if(e9(t))try{e.setTargetAtTime(t,n,r)}catch{try{e.value=t}catch{}}}pump(){if(this.disposed)return;let e=this.ctx;if(!e||e.state!==`running`)return;let t=e.currentTime;this.applyRideTargets(t,!1),this.scheduleBirds(t)}scheduleBirds(e){if(this.muted)return;(this.nextBirdAt===0||this.nextBirdAt<e-1)&&(this.nextBirdAt=e+1.2+Math.random()*2.8);let t=0;for(;this.nextBirdAt<e+.7&&t<3;){let n=Math.max(this.nextBirdAt,e+.03);this.emitBirdPhrase(n),this.nextBirdAt+=3.4+Math.random()*6.8,t+=1}}emitBirdPhrase(e){let t=(Math.random()*2-1)*.7,n=.045+Math.random()*.055,r=Math.floor(Math.random()*5);if(r===0){let r=2400+Math.random()*900;this.birdTone(e,.095,[r,r*1.18,r*1.48],n,t),this.birdTone(e+.145,.1,[r*1.05,r*1.3,r*1.6],n*.85,t)}else if(r===1){let r=3e3+Math.random()*1e3;this.birdTone(e,.3,[r,r*1.12,r*1.02,r*.72],n*.9,t)}else if(r===2){let r=2800+Math.random()*1100,i=4+Math.floor(Math.random()*3),a=e;for(let e=0;e<i;e+=1)this.birdTone(a,.045+Math.random()*.025,[r,r*(1.05+Math.random()*.15)],n*.55,t),a+=.062+Math.random()*.03}else if(r===3){let r=3200+Math.random()*700;for(let i=0;i<6;i+=1){let a=i%2==0;this.birdTone(e+i*.055,.035,[r*(a?.97:1.04),r*(a?1.06:.99)],n*.45,t)}}else{let r=1900+Math.random()*500;this.birdTone(e,.12,[r,r*1.22,r*1.05],n,t),this.birdTone(e+.11,.09,[r*1.1,r*1.3,r],n*.7,t)}}birdTone(e,t,n,r,i){let a=this.ctx,o=this.graph;if(!a||!o||this.disposed||t<=0||n.length===0)return;let s,c,l=null;try{s=a.createOscillator(),c=a.createGain(),typeof a.createStereoPanner==`function`&&(l=a.createStereoPanner(),l.pan.value=E7(i,-1,1))}catch{return}s.type=`sine`;let u=Math.max(e,a.currentTime+.012),d=E7(t*.22,.004,.018),f=l===null?[s,c]:[s,c,l];try{s.frequency.setValueAtTime(Math.max(40,n[0]),u);for(let e=1;e<n.length;e+=1)s.frequency.exponentialRampToValueAtTime(Math.max(40,n[e]),u+t*e/(n.length-1));c.gain.setValueAtTime(w7,u),c.gain.exponentialRampToValueAtTime(Math.max(2e-4,r),u+d),c.gain.exponentialRampToValueAtTime(w7,u+t),s.connect(c),l===null?c.connect(o.master):(c.connect(l),l.connect(o.master)),this.trackSource(s),this.trackNode(c),l!==null&&this.trackNode(l),s.onended=()=>this.releaseVoice(f,s),s.start(u),s.stop(u+t+.04)}catch{this.releaseVoice(f,s)}}bell(){if(this.disposed||this.muted)return;let e=this.ctx,t=this.graph;if(!e||!t||e.state===`closed`)return;let n=typeof performance<`u`&&typeof performance.now==`function`?performance.now():Date.now();if(n<this.nextBellWallAt)return;this.nextBellWallAt=n+220,e.state!==`running`&&this.nudgeResume(e);let r=e.currentTime+.03,i=[[1,.12,.62],[2.02,.058,.5],[2.77,.045,.36],[4.1,.022,.22]];for(let e=0;e<2;e+=1){let t=r+e*.17,n=e===0?1:.82;for(let e of i)this.bellPartial(t,1480*e[0],e[1]*n,e[2])}}bellPartial(e,t,n,r){let i=this.ctx,a=this.graph;if(!i||!a||this.disposed)return;let o,s;try{o=i.createOscillator(),s=i.createGain()}catch{return}o.type=`sine`,o.frequency.value=t;let c=Math.max(e,i.currentTime+.005),l=[o,s];try{s.gain.setValueAtTime(w7,c),s.gain.linearRampToValueAtTime(n,c+.004),s.gain.exponentialRampToValueAtTime(w7,c+r),o.connect(s),s.connect(a.master),this.trackSource(o),this.trackNode(s),o.onended=()=>this.releaseVoice(l,o),o.start(c),o.stop(c+r+.05)}catch{this.releaseVoice(l,o)}}setMuted(e){let t=!!e;if(t===this.muted)return;this.muted=t;let n=this.ctx,r=this.graph;if(n&&r)try{r.master.gain.setTargetAtTime(t?0:C7,n.currentTime,.035)}catch{try{r.master.gain.value=t?0:C7}catch{}}}isMuted(){return this.muted}dispose(){this.disposed||(this.disposed=!0,this.shutdownAudio())}shutdownAudio(){this.controlTimer!==null&&(clearInterval(this.controlTimer),this.controlTimer=null),this.unhookGestures();for(let e of this.sources)try{e.stop()}catch{}for(let e of this.nodes)n9(e);this.sources.clear(),this.nodes.clear();let e=this.ctx;if(this.ctx=null,this.graph=null,e)try{let t=e.close();t&&typeof t.catch==`function`&&t.catch(()=>void 0)}catch{}this.appliedSpeed=NaN,this.appliedSprinting=!1,this.nextBirdAt=0}},a9=null;function o9(e){return{nodeCount:e.nodeCount|0,nodes:Int32Array.from(e.nodes),offsets:Uint32Array.from(e.offsets),to:Uint32Array.from(e.to),cost:Float32Array.from(e.cost)}}function s9(e=`/world/routing.json`){return a9||=fetch(e).then(e=>{if(!e.ok)throw Error(`routing graph HTTP `+e.status);return e.json()}).then(o9).catch(e=>{throw a9=null,e})}function c9(e,t,n){let r=e.nodes,i=1/0,a=0;for(let o=0;o<e.nodeCount;o++){let e=r[o*2]/10-t,s=r[o*2+1]/10-n,c=e*e+s*s;c<i&&(i=c,a=o)}return{index:a,distance:Math.sqrt(i)}}function l9(e,t,n,r,i){let a=c9(e,t,n),o=c9(e,r,i);if(a.index===o.index)return{path:[[e.nodes[a.index*2]/10,e.nodes[a.index*2+1]/10]],distance:0,cost:0,startNode:a.index,endNode:o.index,startSnap:a.distance,endSnap:o.distance,target:[r,i]};let s=e.nodeCount,c=new Float32Array(s);c.fill(1/0);let l=new Int32Array(s);l.fill(-1);let u=new Uint8Array(s),d=[],f=[],p=(e,t)=>{let n=d.length;for(d.push(e),f.push(t);n>0;){let t=n-1>>1;if(d[t]<=e)break;d[n]=d[t],f[n]=f[t],n=t}d[n]=e,f[n]=t},m=()=>{let e=f[0],t=d.pop(),n=f.pop();if(d.length){let e=0;for(;;){let n=e*2+1;if(n>=d.length||(n+1<d.length&&d[n+1]<d[n]&&n++,d[n]>=t))break;d[e]=d[n],f[e]=f[n],e=n}d[e]=t,f[e]=n}return e},h=e.nodes[o.index*2]/10,g=e.nodes[o.index*2+1]/10,_=t=>{let n=e.nodes[t*2]/10-h,r=e.nodes[t*2+1]/10-g;return Math.hypot(n,r)};c[a.index]=0,p(_(a.index),a.index);let v=!1;for(;f.length;){let t=m();if(u[t])continue;if(t===o.index){v=!0;break}u[t]=1;let n=c[t],r=e.offsets[t],i=e.offsets[t+1];for(let a=r;a<i;a++){let r=e.to[a];if(u[r])continue;let i=n+e.cost[a];i<c[r]&&(c[r]=i,l[r]=t,p(i+_(r),r))}}if(!v)return null;let y=[];for(let e=o.index;e!==-1;e=l[e])y.push(e);y.reverse();let b=y.map(t=>[e.nodes[t*2]/10,e.nodes[t*2+1]/10]),x=0;for(let e=1;e<b.length;e++)x+=Math.hypot(b[e][0]-b[e-1][0],b[e][1]-b[e-1][1]);return{path:b,distance:x,cost:c[o.index],startNode:a.index,endNode:o.index,startSnap:a.distance,endSnap:o.distance,target:[r,i]}}var u9={sound:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.7 6a8.6 8.6 0 0 1 0 12"/></svg>`,view:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h4l1.5-2h7L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.4"/></svg>`,map:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/></svg>`,menu:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,close:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>`,share:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.9 7.6-4.4M8.2 13.1l7.6 4.4"/></svg>`};function d9(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function f9(e){return e.toLowerCase().replace(/ё/g,`е`).replace(/[\s\-_.,'"«»()]+/g,` `).trim()}function p9(){return`ЛЕТО · 17:30 · +24°`}function m9(e=!1){return`<div class="brand`+(e?` brand-compact`:``)+`"><span class="brand-mark"><svg viewBox="0 0 32 32" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="22" r="5.2"/><circle cx="24" cy="22" r="5.2"/><path d="M8 22l5-9h6l5 9M13 13h7M11.5 13l-3.5 9M15 11.8l3 0"/></svg></span><span class="brand-word">BIKE <b>MOSCOW</b></span></div>`}var h9={place:`место`,landmark:`ориентир`,street:`улица`,road:`дорога`,park:`парк`,water:`вода`,metro:`метро`,building:`здание`,poi:`место`,poi_shop:`магазин`,railway:`станция`,bridge:`мост`,district:`район`},g9=class{root;shell;modalRoot;toastRoot;handlers;mode=`loader`;modal=null;placeMode=`go`;searchItems=[];lastResults=[];query=``;audioMuted=!1;currentView=`first`;currentPlace=`Красная площадь`;currentTime=`afternoon`;hud={speed:null,fill:null,place:null,pointer:null};lastSpeed=-1;lastPlace=``;toastTimer=null;lastFocus=null;staticDedupe=new Set;touchMode=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches;constructor(e,t){this.root=e,this.handlers=t,this.root.innerHTML=`<div id="ui-shell"></div><div id="ui-modal" hidden></div><div id="ui-toasts" aria-live="polite"></div>`,this.shell=document.getElementById(`ui-shell`),this.modalRoot=document.getElementById(`ui-modal`),this.toastRoot=document.getElementById(`ui-toasts`),document.documentElement.classList.toggle(`is-touch`,this.touchMode),this.root.addEventListener(`click`,this.onClick),this.root.addEventListener(`input`,this.onInput),this.root.addEventListener(`submit`,this.onSubmit),window.addEventListener(`keydown`,this.onWindowKeyDown)}captureOpener(){if(!this.modal){let e=document.activeElement;this.lastFocus=e&&e!==document.body?e:null}}beginModal(e){this.shell.inert=!0,this.modalRoot.hidden=!1,window.setTimeout(()=>{if(!this.modal)return;let t=null;e===`places`&&!this.touchMode&&(t=document.getElementById(`place-search`)),t||=this.modalRoot.querySelector(`.modal-close`),(t||=this.modalRoot.querySelector(`.modal`))?.focus()},0)}isModalOpen(){return this.modal!==null}isTouch(){return this.touchMode}isHud(){return this.mode===`hud`}setSearchItems(e){this.searchItems=e,this.modal===`places`&&this.refreshPlaceResults()}setAudioMuted(e){this.audioMuted=e,this.root.querySelectorAll(`[data-action="toggle-audio"]`).forEach(t=>{t.classList.toggle(`is-off`,e),t.setAttribute(`aria-pressed`,String(e))})}setViewMode(e){this.currentView=e;let t=this.root.querySelector(`[data-action="toggle-view"]`);t&&(t.title=e===`first`?`Вид от первого лица — F`:`Вид от третьего лица — F`)}setTimeLabel(e){this.currentTime=e}setPointerHint(e){this.hud.pointer&&(this.hud.pointer.hidden=!e)}setRoute(e){let t=document.getElementById(`route-chip`);if(!t)return;if(document.documentElement.classList.toggle(`has-route`,!!e),!e){t.hidden=!0;return}t.hidden=!1;let n=document.getElementById(`route-distance`),r=document.getElementById(`route-target`),i=e.distance/1e3;n&&(n.textContent=`Маршрут `+(i>=10?i.toFixed(0):i.toFixed(1))+` км`),r&&(r.textContent=`до `+e.name+(e.snap&&e.snap>30?` · старт в `+Math.round(e.snap)+` м`:``))}showLoader(e=`Соединяем кварталы…`){this.mode=`loader`,this.closeModal(),this.shell.innerHTML=`<div class="loader-screen"><div class="loader-kicker">`+m9()+`</div><div class="loader-title">Москва<br><em>загружается</em></div><div class="loader-track"><i></i></div><div class="loader-text" id="loader-text">`+d9(e)+`</div><div class="loader-credit">OpenStreetMap · SRTM · Three.js</div></div>`}setLoaderText(e){let t=document.getElementById(`loader-text`);t&&(t.textContent=e)}showCover(){this.mode=`cover`,this.closeModal();let e=[`zaryadye`,`bolshoi`,`moscow-city`,`gorky`,`vdnkh`].map(e=>Sy.find(t=>t.id===e)).filter(Boolean).map(e=>`<button class="quick-place" data-action="quick-place" data-place-id="`+d9(e.id)+`"><span>`+d9(e.ru)+`</span><i>↗</i></button>`).join(``);this.shell.innerHTML=`<div class="cover"><div class="cover-top">`+m9()+`<div class="cover-meta"><span class="pulse-dot"></span>`+p9()+`</div></div><div class="cover-main"><p class="eyebrow">МОСКВА · 55.75° N · 37.62° E</p><h1>Город<br><em>под колёсами.</em></h1><p class="cover-sub">Пролетите над Кремлём, выберите улицу — и окажитесь на велосипеде. Без установки и регистрации.</p><div class="cta-row"><button class="btn primary" data-action="go-start">Начать на Красной площади <span>→</span></button><button class="btn ghost" data-action="open-places">Выбрать место</button></div></div><div class="cover-bottom"><div class="cover-places-wrap"><span class="cover-places-label">СТАРТЫ РЯДОМ С СЕРДЦЕМ ГОРОДА</span><div class="quick-places">`+e+`</div></div><div class="cover-note">Лучше всего — с мышью и клавиатурой.<br>На телефоне тоже можно.</div></div><div class="cover-credit">3D-Москва по открытым данным <span>·</span> © OpenStreetMap contributors · SRTM/NASA</div></div>`}showLanding(e){this.mode=`landing`,this.closeModal(),this.currentPlace=e,this.shell.innerHTML=`<div class="landing-reveal"><span class="landing-kicker">ПРИЗЕМЛЯЕМСЯ</span><strong>`+d9(e)+`</strong><span class="landing-line"></span></div>`}showHud(e){this.mode=`hud`,this.closeModal(),this.currentPlace=e,this.shell.innerHTML=`<div class="hud"><div class="hud-top">`+m9(!0)+`<div class="hud-place"><span class="pulse-dot"></span><span id="hud-place-name">`+d9(e)+`</span></div><div class="hud-actions"><button class="icon-btn" data-action="toggle-audio" aria-label="Звук" aria-pressed="false" title="Звук">`+u9.sound+`</button><button class="icon-btn" data-action="toggle-view" aria-label="Сменить вид — F" title="Сменить вид — F">`+u9.view+`</button><button class="icon-btn" data-action="open-map" aria-label="Карта — M" title="Карта — M">`+u9.map+`</button><button class="icon-btn" data-action="open-menu" aria-label="Меню — Esc" title="Меню — Esc">`+u9.menu+`</button></div></div><div class="route-chip" id="route-chip" hidden><span class="route-glyph">↗</span><span class="route-copy"><b id="route-distance"></b><small id="route-target"></small></span><button class="route-clear" type="button" data-action="clear-route" aria-label="Убрать маршрут">×</button></div><div class="speedo"><div class="speedo-top"><span id="speedo-value">0</span><span class="speedo-unit">км/ч</span></div><div class="speedo-bar"><i id="speedo-fill"></i></div><div class="speedo-caption">BIKE MOSCOW · ЛЕТО</div></div><div class="minimap-card"><canvas id="minimap-canvas" aria-label="Миникарта"></canvas><span class="minimap-n">С</span></div><div class="ride-hints"><span><kbd>W A S D</kbd> ехать</span><span><kbd>Shift</kbd> быстрее</span><span><kbd>Пробел</kbd> тормоз</span><span><kbd>Мышь</kbd> осмотреться</span><span><kbd>F</kbd> вид</span><span><kbd>M</kbd> карта</span><span><kbd>R</kbd> с места</span></div><div class="pointer-hint" id="pointer-hint">Кликните по городу, чтобы осмотреться</div><div id="touch-root"></div></div>`,this.hud.speed=document.getElementById(`speedo-value`),this.hud.fill=document.getElementById(`speedo-fill`),this.hud.place=document.getElementById(`hud-place-name`),this.hud.pointer=document.getElementById(`pointer-hint`),this.lastSpeed=-1,this.lastPlace=``,this.setAudioMuted(this.audioMuted),this.setViewMode(this.currentView)}updateHud(e,t){if(this.mode!==`hud`||!this.hud.speed)return;let n=Math.max(0,Math.round(e));n!==this.lastSpeed&&(this.lastSpeed=n,this.hud.speed.textContent=String(n),this.hud.fill&&(this.hud.fill.style.transform=`scaleX(`+Math.max(.015,Math.min(1,n/36)).toFixed(3)+`)`)),t&&t!==this.lastPlace&&(this.lastPlace=t,this.currentPlace=t,this.hud.place&&(this.hud.place.textContent=t))}toast(e,t=2600){this.toastTimer!==null&&window.clearTimeout(this.toastTimer),this.toastRoot.innerHTML=`<div class="toast">`+d9(e)+`</div>`;let n=this.toastRoot.firstElementChild;n&&requestAnimationFrame(()=>n.classList.add(`show`)),this.toastTimer=window.setTimeout(()=>{this.toastRoot.innerHTML=``,this.toastTimer=null},t)}openPlaces(e=`go`){this.captureOpener(),this.modal=`places`,this.placeMode=e,this.query=``,this.beginModal(`places`);let t=e===`route`,n=t?`Маршрут по Москве`:`Выберите место`,r=t?`Куда построить маршрут?`:`Улица, площадь, парк, адрес…`,i=t?`Велосипедный маршрут по дорожному графу Москвы · выберите точку назначения`:`OSM-поиск по улицам, зданиям, станциям и паркам · нажмите на результат, чтобы полететь`;this.modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal places-modal" role="dialog" aria-modal="true" aria-label="`+d9(n)+`" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">КУДА ПОЕДЕМ?</p><h2>`+d9(n)+`</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">`+u9.close+`</button></div><form class="searchbox" data-search-form role="search"><span class="search-ico">⌕</span><input id="place-search" type="search" inputmode="search" autocomplete="off" spellcheck="false" placeholder="`+d9(r)+`" aria-label="Поиск места"><kbd>Enter</kbd></form><div id="place-results" class="place-results" aria-live="polite" aria-atomic="true"></div><div class="modal-foot">`+d9(i)+`</div></section></div>`,this.refreshPlaceResults()}openMenu(e){this.captureOpener(),this.modal=`menu`,this.beginModal(`menu`);let t=e||{afternoon:`День`,golden:`Золотой час`,night:`Ночь`}[this.currentTime]||`День`;this.modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal menu-modal" role="dialog" aria-modal="true" aria-label="Меню" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">ПАУЗА</p><h2>Можно осмотреться</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">`+u9.close+`</button></div><div class="menu-actions"><button class="btn primary ink" data-action="close-modal">Продолжить поездку <span>→</span></button><button class="btn line" data-action="open-places">Выбрать другое место</button><button class="btn line" data-action="open-route">Построить маршрут</button><button class="btn line" data-action="share">`+u9.share+` Поделиться этим местом</button>`+(this.handlers.onCycleTime?`<button class="btn line" data-action="cycle-time">Время суток: `+d9(t)+` ↻</button>`:``)+`</div><div class="menu-grid"><section><h3>Как управлять</h3><dl class="keys-list"><dt><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / стрелки</dt><dd>ехать и поворачивать</dd><dt><kbd>Shift</kbd></dt><dd>быстрее крутить педали</dd><dt><kbd>Пробел</kbd></dt><dd>тормозить</dd><dt><kbd>Мышь</kbd></dt><dd>смотреть по сторонам</dd><dt><kbd>F</kbd></dt><dd>первый / третий взгляд</dd><dt><kbd>M</kbd></dt><dd>карта</dd><dt><kbd>R</kbd></dt><dd>вернуться на свободное место</dd><dt><kbd>Esc</kbd></dt><dd>это меню</dd></dl></section><section><h3>О городе</h3><p>Геометрия улиц, домов, воды и парков — из открытых данных OpenStreetMap. Высоты — SRTM/NASA. Детали и модели ориентиров процедурные и авторские, а не обмерная реконструкция.</p><p class="fine">© OpenStreetMap contributors · ODbL · SRTM/NASA<br>BIKE MOSCOW — независимый проект о Москве, которую хочется объехать.</p></section></div></section></div>`}openMap(){this.captureOpener(),this.modal=`map`,this.beginModal(`map`),this.modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal map-modal" role="dialog" aria-modal="true" aria-label="Карта Москвы" tabindex="-1"><div class="modal-head"><div><p class="eyebrow">ВЕСЬ ГОРОД НА ОДНОЙ КАРТЕ</p><h2>Москва и её улицы</h2></div><button class="modal-close" data-action="close-modal" aria-label="Закрыть">`+u9.close+`</button></div><div class="bigmap-wrap"><canvas id="bigmap-canvas" aria-label="Обзорная карта Москвы"></canvas></div><div class="map-foot"><span><i class="legend-dot landmark"></i>ориентиры</span><span><i class="legend-dot water"></i>вода</span><span><i class="legend-dot park"></i>зелень</span><span>Вы — светлый указатель</span><span class="map-credit">© OpenStreetMap contributors · ODbL</span></div></section></div>`}closeModal(){if(!this.modal)return;this.modal=null,this.modalRoot.hidden=!0,this.modalRoot.innerHTML=``,this.query=``,this.placeMode=`go`,this.shell.inert=!1;let e=this.lastFocus;this.lastFocus=null,e&&e.isConnected&&e.focus()}onWindowKeyDown=e=>{if(!this.modal)return;if(e.key===`Escape`){e.preventDefault(),e.stopImmediatePropagation(),this.closeModal();return}if(e.key!==`Tab`)return;let t=Array.from(this.modalRoot.querySelectorAll(`a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])`)).filter(e=>e.offsetParent!==null);if(!t.length)return;let n=document.activeElement;if(!n||!t.includes(n)){e.preventDefault(),t[0].focus();return}let r=t.indexOf(n);e.shiftKey&&r===0?(e.preventDefault(),t[t.length-1].focus()):!e.shiftKey&&r===t.length-1&&(e.preventDefault(),t[0].focus())};choosePlace(e){let t=this.placeMode===`route`;this.closeModal(),t?this.handlers.onRouteTo?.(e):this.handlers.onBeginAt(e)}onSubmit=e=>{if(this.modal!==`places`||(e.preventDefault(),!this.lastResults.length))return;let t=this.lastResults[0];this.handlers.onUserGesture?.(),this.choosePlace({lat:t.lat,lon:t.lon,name:t.n,heading:t.heading,blurb:t.blurb})};onClick=e=>{let t=e.target;if(t.classList?.contains(`modal-backdrop`)&&t){this.closeModal();return}let n=t.closest(`[data-action]`);if(!n)return;this.handlers.onUserGesture?.();let r=n.dataset.action||``;if(r===`go-start`)this.handlers.onBeginAt({...Sy[0],name:Sy[0].ru,heading:Sy[0].heading});else if(r===`quick-place`){let e=Sy.find(e=>e.id===n.dataset.placeId);e&&this.choosePlace({lat:e.lat,lon:e.lon,name:e.ru,heading:e.heading,placeId:e.id,blurb:e.blurb})}else if(r===`open-places`)this.openPlaces();else if(r===`open-route`)this.openPlaces(`route`);else if(r===`close-modal`)this.closeModal();else if(r===`go-result`){let e=this.lastResults[Number(n.dataset.i||0)];e&&this.choosePlace({lat:e.lat,lon:e.lon,name:e.n,heading:e.heading,blurb:e.blurb})}else r===`toggle-audio`?this.handlers.onToggleAudio():r===`toggle-view`?this.handlers.onToggleView():r===`open-map`?this.handlers.onOpenMap():r===`open-menu`?this.openMenu():r===`share`?this.handlers.onShare():r===`cycle-time`?this.handlers.onCycleTime?.():r===`recover`?this.handlers.onRecover():r===`clear-route`&&this.handlers.onClearRoute?.()};onInput=e=>{let t=e.target;t&&t.id===`place-search`&&(this.query=t.value||``,this.refreshPlaceResults())};refreshPlaceResults(){let e=document.getElementById(`place-results`);e&&(this.query.trim().length<2?(this.lastResults=[],e.innerHTML=this.placeCards()):(this.lastResults=this.searchPlaces(this.query),e.innerHTML=this.lastResults.length?`<div class="result-list">`+this.lastResults.map((e,t)=>`<button class="result-row" data-action="go-result" data-i="`+t+`"><span class="result-kind">`+d9(h9[e.kind]||e.kind)+`</span><span class="result-name">`+d9(e.n)+`</span><span class="result-arrow">→</span></button>`).join(``)+`</div>`:`<div class="empty-results"><strong>Ничего не нашлось</strong><span>Попробуйте «Тверская», «Зарядье» или «Арбат».</span></div>`))}placeCards(){return`<div class="place-grid">`+Sy.map((e,t)=>`<button class="place-card" data-action="quick-place" data-place-id="`+d9(e.id)+`"><span class="place-card-index">`+String(t+1).padStart(2,`0`)+`</span><strong>`+d9(e.ru)+`</strong><em>`+d9(e.en)+`</em><span class="place-card-blurb">`+d9(e.blurb)+`</span><span class="place-card-go">Лететь сюда <i>↗</i></span></button>`).join(``)+`</div>`}searchPlaces(e){let t=f9(e).split(` `).filter(Boolean);if(!t.length)return[];let n=[],r=new Set,i=f9(e),a=(e,a)=>{let o=f9(e.n),s=o+` `+f9(e.sub||``);if(!t.every(e=>s.includes(e)))return;let c=o+`|`+e.lat.toFixed(3)+`|`+e.lon.toFixed(3);if(r.has(c))return;r.add(c);let l=o===i?0:o.startsWith(i)?10:o.includes(i)?20:100+a;n.push({r:e,score:l})};for(let e of Sy)a({n:e.ru,sub:e.en+` `+e.blurb,kind:`place`,lat:e.lat,lon:e.lon,heading:e.heading,blurb:e.blurb,placeId:e.id},1);for(let e of xy)a({n:e.ru,sub:e.en+` `+e.blurb,kind:`landmark`,lat:e.lat,lon:e.lon,heading:0,blurb:e.blurb},1);for(let e of this.searchItems)a({n:e.n,sub:(e.t||``)+` `+(h9[e.k]||e.k||``),kind:e.k||`place`,lat:e.lat,lon:e.lon},4);return n.sort((e,t)=>e.score-t.score||e.r.n.length-t.r.n.length),n.slice(0,40).map(e=>e.r)}};function _9(e,t,n,r,i){e.beginPath();for(let a=0;a<t.o.length;a++){let o=i(t.o[a][0]+n,t.o[a][1]+r);a===0?e.moveTo(o[0],o[1]):e.lineTo(o[0],o[1])}e.closePath();for(let a of t.h||[]){for(let t=0;t<a.length;t++){let o=i(a[t][0]+n,a[t][1]+r);t===0?e.moveTo(o[0],o[1]):e.lineTo(o[0],o[1])}e.closePath()}}var v9=class{overview=null;overviewReady=!1;overviewExtent=null;loading=!1;route=null;constructor(){}setRoute(e){this.route=e}preloadOverview(){this.ensureOverview()}ensureOverview(){if(this.overview||this.loading)return;this.loading=!0;let e=new Image;e.decoding=`async`,e.onload=()=>{this.overviewReady=!0,this.overview=e},e.onerror=()=>{this.overviewReady=!1,this.loading=!1,this.overview=null},e.src=`/world/overview.png`,this.overview=e}overviewArrived(){return this.overviewReady&&!!this.overview&&this.overview.naturalWidth>0}prepare(e){let t=Math.min(2,window.devicePixelRatio||1),n=e.clientWidth||220,r=e.clientHeight||220,i=Math.round(n*t),a=Math.round(r*t);(e.width!==i||e.height!==a)&&(e.width=i,e.height=a);let o=e.getContext(`2d`);return o.setTransform(t,0,0,t,0,0),o.clearRect(0,0,n,r),{ctx:o,w:n,h:r,dpr:t}}drawLocal(e,t,n,r,i,a=420){let{ctx:o,w:s,h:c}=this.prepare(e);o.save(),o.fillStyle=`#10251e`,o.fillRect(0,0,s,c);let l=Math.min(s,c)/(2*a),u=s/2,d=c/2,f=(e,t)=>[u+(e-n)*l,d+(t-r)*l],p=o.createRadialGradient(u,d,0,u,d,Math.max(s,c)*.7);p.addColorStop(0,`rgba(10,30,24,0)`),p.addColorStop(1,`rgba(4,17,13,.8)`);for(let e of t.tiles.values()){let t=e.tx*1024,i=e.tz*1024;if(!(t>n+a+1024||t+1024<n-a||i>r+a+1024||i+1024<r-a)){for(let n of e.data.green)_9(o,n,t,i,f),o.fillStyle=n.k===1?`#253d2a`:`#355634`,o.fill(`evenodd`);for(let n of e.data.water)_9(o,n,t,i,f),o.fillStyle=`#407083`,o.fill(`evenodd`);o.fillStyle=`rgba(190,179,149,.25)`;for(let n of e.data.buildings){o.beginPath();for(let e=0;e<n.p.length;e++){let r=f(n.p[e][0]+t,n.p[e][1]+i);e===0?o.moveTo(r[0],r[1]):o.lineTo(r[0],r[1])}o.closePath(),o.fill()}}}let m=[...Array(13).keys()].sort((e,t)=>t-e);for(let e of m){o.strokeStyle=e<=3?`#e6d397`:e===10?`#76a896`:e>=8?`#8b8874`:e>=6?`#857d69`:`#c0b58b`,o.lineCap=`round`,o.lineJoin=`round`;for(let n of t.tiles.values()){let t=n.tx*1024,r=n.tz*1024;for(let i of n.data.roads)if(i.c===e){o.beginPath();for(let e=0;e<i.p.length;e++){let n=f(i.p[e][0]+t,i.p[e][1]+r);e===0?o.moveTo(n[0],n[1]):o.lineTo(n[0],n[1])}o.lineWidth=Math.max(.7,Math.min(5.5,(i.w||4)*l*(e<=3?1.05:.85))),o.stroke()}}}if(this.route&&this.route.length>1){o.save(),o.lineJoin=`round`,o.lineCap=`round`,o.beginPath();for(let e=0;e<this.route.length;e++){let t=f(this.route[e][0],this.route[e][1]);e===0?o.moveTo(t[0],t[1]):o.lineTo(t[0],t[1])}o.strokeStyle=`rgba(7,20,15,.9)`,o.lineWidth=5.4,o.stroke(),o.strokeStyle=`#ffd86b`,o.lineWidth=2.7,o.stroke(),o.restore()}for(let e of xy){let[t,i]=_y(e.lat,e.lon),a=u+(t-n)*l,f=d+(i-r)*l;a<-10||f<-10||a>s+10||f>c+10||(o.save(),o.translate(a,f),o.rotate(Math.PI/4),o.fillStyle=`#f3cf6b`,o.fillRect(-2.4,-2.4,4.8,4.8),o.restore())}o.save(),o.translate(u,d),o.rotate(-i),o.shadowColor=`rgba(0,0,0,.5)`,o.shadowBlur=6,o.fillStyle=`#f6efdc`,o.beginPath(),o.moveTo(0,-9),o.lineTo(6,7),o.lineTo(0,4),o.lineTo(-6,7),o.closePath(),o.fill(),o.shadowBlur=0,o.fillStyle=`#10241d`,o.beginPath(),o.arc(0,0,2.1,0,Math.PI*2),o.fill(),o.restore(),o.fillStyle=`rgba(246,239,220,.8)`,o.font=`600 10px ui-sans-serif, system-ui, sans-serif`,o.fillText(`С`,8,14),o.restore(),o.fillStyle=p,o.fillRect(0,0,s,c)}drawBig(e,t,n,r,i){this.ensureOverview();let{ctx:a,w:o,h:s}=this.prepare(e);a.save(),a.fillStyle=`#10251e`,a.fillRect(0,0,o,s);let c=t.manifest?.extent||{minX:-18500,minZ:-17e3,maxX:18500,maxZ:17500},l=c.maxX-c.minX,u=c.maxZ-c.minZ,d=Math.min((o-36)/l,(s-36)/u),f=(o-l*d)/2,p=(s-u*d)/2,m=(e,t)=>[f+(e-c.minX)*d,p+(t-c.minZ)*d];if(this.overviewArrived()&&this.overview)a.globalAlpha=.97,a.drawImage(this.overview,f,p,l*d,u*d),a.globalAlpha=1;else for(let e of t.tiles.values())for(let t of e.data.water)_9(a,t,e.tx*1024,e.tz*1024,m),a.fillStyle=`#4b7889`,a.fill();if(this.route&&this.route.length>1){a.save(),a.lineJoin=`round`,a.lineCap=`round`,a.beginPath();for(let e=0;e<this.route.length;e++){let t=m(this.route[e][0],this.route[e][1]);e===0?a.moveTo(t[0],t[1]):a.lineTo(t[0],t[1])}a.strokeStyle=`rgba(7,20,15,.9)`,a.lineWidth=4.4,a.stroke(),a.strokeStyle=`#ffd86b`,a.lineWidth=2.2,a.stroke(),a.restore()}a.font=`600 10px ui-sans-serif, system-ui, sans-serif`,a.textBaseline=`middle`;let h=[];for(let e of[`kremlin`,`moscowCity`,`msu`,`luzhniki`,`vdnkh`,`ostankino`]){let t=xy.find(t=>t.kind===e);if(!t)continue;let[n,r]=_y(t.lat,t.lon),[i,c]=m(n,r);if(i<0||c<0||i>o||c>s)continue;a.fillStyle=`#f3cf6b`,a.beginPath(),a.arc(i,c,3.1,0,Math.PI*2),a.fill();let l=t.ru.length>28?t.ru.slice(0,27)+`…`:t.ru,u=a.measureText(l).width,d=i+7,f=c-7,p=[d-2,f-7,d+u+2,f+7];h.some(e=>!(p[2]<e[0]||p[0]>e[2]||p[3]<e[1]||p[1]>e[3]))||(h.push(p),a.fillStyle=`rgba(246,239,220,.92)`,a.fillText(l,d,f))}let[g,_]=m(n,r);a.strokeStyle=`#f6efdc`,a.lineWidth=1.5,a.beginPath(),a.arc(g,_,11,0,Math.PI*2),a.stroke(),a.save(),a.translate(g,_),a.rotate(-i),a.fillStyle=`#f6efdc`,a.beginPath(),a.moveTo(0,-8),a.lineTo(5.5,6),a.lineTo(0,3.5),a.lineTo(-5.5,6),a.closePath(),a.fill(),a.restore(),a.fillStyle=`rgba(246,239,220,.6)`,a.font=`500 10px ui-sans-serif, system-ui, sans-serif`,a.textAlign=`right`,a.fillText(`Москва · схема города`,o-14,s-12),a.restore()}},y9=(e,t,n)=>Math.max(t,Math.min(n,e));function b9(e,t,n={}){let r=document.querySelector(`#ui #touch-root`);if(!r)return{dispose(){}};let i=document.createElement(`div`);i.className=`touch-controls`,i.innerHTML=`<div class="touch-pad" role="group" tabindex="0" aria-describedby="touch-hint" aria-label="Руль и газ"><span class="touch-knob"></span></div><button class="touch-brake" type="button" aria-label="Тормоз">Тормоз</button><button class="touch-recover" type="button" aria-label="Вернуться на свободное место">R · с места</button><div class="touch-hint" id="touch-hint">Веди пальцем — руль и газ · свайп по городу — осмотр</div>`,r.replaceChildren(i);let a=i.querySelector(`.touch-pad`),o=i.querySelector(`.touch-knob`),s=i.querySelector(`.touch-brake`),c=i.querySelector(`.touch-recover`),l=null,u=null,d=null,f=0,p=0,m=(t,n)=>{let r=a.getBoundingClientRect(),i=Math.max(1,Math.min(r.width,r.height)/2);e.touchSteer=y9(-t/i,-1,1),e.touchThrottle=y9(-n/i,0,1);let s=Math.hypot(t,n),c=s>i?i/s:1;o.style.transform=`translate(`+(t*c).toFixed(1)+`px, `+(n*c).toFixed(1)+`px)`},h=e=>{if(e.pointerType===`mouse`||l!==null)return;e.preventDefault(),l=e.pointerId;try{a.setPointerCapture(e.pointerId)}catch{}let t=a.getBoundingClientRect();m(e.clientX-(t.left+t.width/2),e.clientY-(t.top+t.height/2))},g=e=>{if(e.pointerId!==l)return;let t=a.getBoundingClientRect();m(e.clientX-(t.left+t.width/2),e.clientY-(t.top+t.height/2))},_=t=>{t.pointerId===l&&(l=null,e.touchSteer=0,e.touchThrottle=0,o.style.transform=``)},v=t=>{if(t.pointerType!==`mouse`&&u===null){t.preventDefault(),u=t.pointerId;try{s.setPointerCapture(t.pointerId)}catch{}e.touchBrake=!0}},y=t=>{t.pointerId===u&&(u=null,e.touchBrake=!1)},b=e=>{if(e.pointerType===`touch`&&e.target===t&&d===null){d=e.pointerId,f=e.clientX,p=e.clientY;try{t.setPointerCapture(e.pointerId)}catch{}}},x=t=>{t.pointerId===d&&(e.touchLookX+=t.clientX-f,e.touchLookY+=t.clientY-p,f=t.clientX,p=t.clientY)},S=e=>{e.pointerId===d&&(d=null)},C=()=>{l=null,u=null,d=null,e.touchSteer=0,e.touchThrottle=0,e.touchBrake=!1,e.touchLookX=0,e.touchLookY=0,o.style.transform=``},w=new AbortController,T={signal:w.signal};return a.addEventListener(`pointerdown`,h,T),a.addEventListener(`pointermove`,g,T),a.addEventListener(`pointerup`,_,T),a.addEventListener(`pointercancel`,_,T),a.addEventListener(`lostpointercapture`,_,T),s.addEventListener(`pointerdown`,v,T),s.addEventListener(`pointerup`,y,T),s.addEventListener(`pointercancel`,y,T),s.addEventListener(`lostpointercapture`,y,T),c.addEventListener(`click`,e=>{e.preventDefault(),n.onRecover?.()},T),t.addEventListener(`pointerdown`,b,T),t.addEventListener(`pointermove`,x,T),t.addEventListener(`pointerup`,S,T),t.addEventListener(`pointercancel`,S,T),t.addEventListener(`lostpointercapture`,S,T),window.addEventListener(`blur`,C,T),{dispose(){w.abort(),C(),i.remove()}}}var x9=.065,S9=.02,C9=4.2,w9=24,T9=90,E9=5,eS=2,tS=90,nS=400,rS=7,iS=1/4294967296,aS=[0xe9eae6,0xc3c8cb,8226187,4146764,2040871,0xb23a32,2903934,3108710,0xd8ae36,7040844,6706287];function oS(e,t,n){return function(e){return e>>>=0,e^=e>>>16,e=Math.imul(e,0x7feb352d),e^=e>>>15,e=Math.imul(e,0x846ca68b),(e^=e>>>16)>>>0}(Math.imul(e|0,0x9e3779b1)^Math.imul(t|0,0x85ebca6b)^Math.imul(n|0,0xc2b2ae35)|0)}function sS(e,t){return e.priority===t.priority?e.id<t.id?-1:+(e.id>t.id):e.priority-t.priority}function cS(e,t,n,r){let i=e.getAttribute(`position`).count,a=new Float32Array(i*3);for(let e=0;e<i;e++)a[e*3]=t,a[e*3+1]=n,a[e*3+2]=r;e.setAttribute(`color`,new io(a,3))}function lS(e,t,n,r,i){let a=t.index?t.toNonIndexed():t;a.getAttribute(`normal`)||a.computeVertexNormals(),a.getAttribute(`uv`)&&a.deleteAttribute(`uv`),cS(a,n,r,i),e.push(a),a!==t&&t.dispose()}function uS(){let e=.75,t=.64,n=.86,r=1.43,i=-1.25,a=.98,o=-1.02,s=.42,c=new Float32Array([-.75,n,i,e,n,i,e,n,a,-.75,n,a,-.64,r,o,t,r,o,t,r,s,-.64,r,s]),l=[0,1,2,0,2,3,4,6,5,4,7,6,1,0,4,1,4,5,2,1,5,2,5,6,3,2,6,3,6,7,0,3,7,0,7,4],u=new So;u.setAttribute(`position`,new io(c,3)),u.setIndex(l);let d=u.toNonIndexed();return u.dispose(),d.computeVertexNormals(),d}function dS(){let e=[];lS(e,new ml(1.66,.5,3.95).translate(0,.62,0),1,1,1),lS(e,new ml(1.58,.1,1.3).translate(0,.92,1.2),1,1,1),lS(e,new ml(1.58,.08,.78).translate(0,.91,-1.52),1,1,1),lS(e,uS(),.2,.26,.32),lS(e,new ml(1.28,.06,1.42).translate(0,1.46,-.3),1,1,1),lS(e,new ml(1.68,.14,.18).translate(0,.42,1.93),.09,.095,.1),lS(e,new ml(1.68,.14,.18).translate(0,.42,-1.93),.09,.095,.1);for(let t=0;t<4;t++){let n=t%2==0?-.74:.74,r=t<2?1.26:-1.26;lS(e,new gl(.32,.32,.22,8).rotateZ(Math.PI/2).translate(n,.33,r),.035,.035,.04)}lS(e,new ml(.36,.14,.06).translate(-.52,.74,1.97),1,.86,.6),lS(e,new ml(.36,.14,.06).translate(.52,.74,1.97),1,.86,.6),lS(e,new ml(.34,.12,.05).translate(-.54,.76,-1.98),.7,.08,.06),lS(e,new ml(.34,.12,.05).translate(.54,.76,-1.98),.7,.08,.06);let t=u2(e,!1);for(let t=0;t<e.length;t++)e[t].dispose();if(!t)throw Error(`TrafficSystem: car geometry merge failed`);return t.computeBoundingSphere(),t.computeBoundingBox(),t}var fS=class{mesh;terrain;maxCars;material;geometry;palette;tileCache=new Map;previousS=new Map;stats={cars:0,drawCalls:0};cars=[];lastTiles=[];enabled=!0;disposed=!1;_matrix=new fr;_quat=new _n;_euler=new Sr;_pos=new V;_scale=new V;constructor(e,t,n){this.terrain=t;let r=n?.maxCars??tS;Number.isFinite(r)||(r=tS),this.maxCars=Math.max(0,Math.min(nS,Math.floor(r))),this.geometry=dS(),this.material=new Cf({vertexColors:!0}),this.palette=aS.map(e=>new U(e)),this.mesh=new nl(this.geometry,this.material,Math.max(1,this.maxCars)),this.mesh.name=`traffic_cars`,this.mesh.instanceMatrix.setUsage(_t),this.mesh.count=0,this.mesh.visible=!1,this.mesh.frustumCulled=!1,this.mesh.castShadow=!1,this.mesh.receiveShadow=!0,e.add(this.mesh)}syncTiles(e){if(this.disposed)return;let t=[];for(let n of e)n&&n.data&&t.push(n);let n=this.lastTiles;if(t.length===n.length){let e=!0;for(let r=0;r<t.length;r++)if(t[r]!==n[r]){e=!1;break}if(e)return}let r=new Set,i=[];for(let e=0;e<t.length;e++)r.has(t[e].key)||(r.add(t[e].key),i.push(t[e]));this.lastTiles=i;for(let e of Array.from(this.tileCache.keys()))r.has(e)||this.tileCache.delete(e);let a=[];for(let e=0;e<i.length;e++){let t=i[e],n=this.tileCache.get(t.key);n&&n.tile===t||(n={tile:t,candidates:this.buildCandidates(t)},this.tileCache.set(t.key,n));for(let e=0;e<n.candidates.length;e++)a.push(n.candidates[e])}a.sort(sS);let o=Math.min(a.length,this.maxCars),s=this.previousS;s.clear();for(let e=0;e<this.cars.length;e++)s.set(this.cars[e].candidate.id,this.cars[e].s);let c=Array(o);for(let e=0;e<o;e++){let t=a[e],n=s.get(t.id),r={candidate:t,s:n!==void 0&&n>=0&&n<t.route.length?n:t.initialS};c[e]=r,this.mesh.setColorAt(e,this.palette[t.color]),this.writePose(e,r)}this.cars=c,this.mesh.count=o,this.mesh.instanceMatrix.needsUpdate=!0,this.mesh.instanceColor&&(this.mesh.instanceColor.needsUpdate=!0),this.mesh.visible=this.enabled&&o>0,this.stats.cars=o,this.stats.drawCalls=+!!this.mesh.visible}update(e){if(this.disposed||!this.enabled||this.cars.length===0||!(e>0)||!Number.isFinite(e))return;let t=this.cars;for(let n=0;n<t.length;n++){let r=t[n],i=r.candidate,a=i.route.length,o=(r.s+i.dir*i.speed*e)%a;o<0&&(o+=a),r.s=o,this.writePose(n,r)}this.mesh.instanceMatrix.needsUpdate=!0}setEnabled(e){this.enabled=!!e;let t=this.enabled&&!this.disposed&&this.cars.length>0;this.mesh.visible=t,this.stats.drawCalls=+!!t}getStats(){return this.stats}dispose(){this.disposed||(this.disposed=!0,this.mesh.visible=!1,this.mesh.count=0,this.mesh.removeFromParent(),this.mesh.dispose(),this.geometry.dispose(),this.material.dispose(),this.cars=[],this.lastTiles=[],this.tileCache.clear(),this.previousS.clear(),this.stats.cars=0,this.stats.drawCalls=0)}buildCandidates(e){let t=[],n=e.data&&Array.isArray(e.data.roads)?e.data.roads:[],r=e.tx*ly,i=e.tz*ly;for(let a=0;a<n.length;a++){let o=n[a];if(!o||!o.p||o.p.length<2||o.b||!Number.isFinite(o.c)||!Number.isFinite(o.w))continue;let s=Math.floor(o.c);if(s<0||s>7)continue;let c=o.w;if(c<C9)continue;let l=o.p.length,u=[],d=[];for(let e=0;e<l;e++){let t=o.p[e];if(!t||!Number.isFinite(t[0])||!Number.isFinite(t[1]))continue;let n=r+t[0],a=i+t[1];if(u.length>0){let e=n-u[u.length-1],t=a-d[d.length-1];if(e*e+t*t<.0025)continue}u.push(n),d.push(a)}if(u.length<2)continue;let f=new Float64Array(u.length),p=0;for(let e=1;e<u.length;e++)p+=Math.hypot(u[e]-u[e-1],d[e]-d[e-1]),f[e]=p;if(!(p>=w9))continue;let m=Float32Array.from(u),h=Float32Array.from(d),g=new Float32Array(u.length);for(let e=0;e<u.length;e++)g[e]=this.terrain.heightAt(m[e],h[e])+x9+S9;let _={xs:m,zs:h,ys:g,cum:f,length:p},v=1+Math.floor(p/T9);v=Math.min(v,s<=4?E9:eS);let y=oS(e.tx,e.tz,a),b=Math.max(1,Math.min(3,Math.floor(c/6.4)));for(let n=0;n<v;n++){let r=oS(y,n,1)*iS,i=s<=4?r*.65:.25+r,o=oS(y,n,2)&1?-1:1,l=(oS(y,n,3)%b+.5)*(c*.5/b),u=rS+oS(y,n,4)*iS*7,d=oS(y,n,5)%aS.length,f=.9+oS(y,n,6)*iS*.22,m=c<5.2?.86:1,h=oS(y,n,7)*iS,g=(n+.5+(h-.5)*.5)/v*p;g<0&&(g=0),g>=p&&(g=p*.5),t.push({id:e.key+`:`+a+`:`+n,priority:i,slot:n,slotCount:v,route:_,dir:o,lane:l,speed:u,color:d,scaleX:m,scaleZ:f,initialS:g})}}return t}writePose(e,t){let n=t.candidate,r=n.route,i=r.cum,a=t.s,o=0,s=i.length-1;for(;o+1<s;){let e=o+s>>1;i[e]<=a?o=e:s=e}let c=o,l=o+1,u=r.xs[l]-r.xs[c],d=r.zs[l]-r.zs[c],f=i[l]-i[c],p=f>1e-6?(a-i[c])/f:0,m=Math.hypot(u,d)||1,h=u/m,g=d/m,_=h*n.dir,v=g*n.dir,y=r.xs[c]+u*p-v*n.lane,b=r.zs[c]+d*p+_*n.lane,x=r.ys[c]+(r.ys[l]-r.ys[c])*p,S=(r.ys[l]-r.ys[c])*n.dir;this._euler.set(-Math.atan2(S,m),Math.atan2(_,v),0,`YXZ`),this._quat.setFromEuler(this._euler),this._pos.set(y,x,b),this._scale.set(n.scaleX,1,n.scaleZ),this._matrix.compose(this._pos,this._quat,this._scale),this.mesh.setMatrixAt(e,this._matrix)}},pS=2500,mS=24,hS=24,gS=.079,_S=.86,vS=.45,yS=.27,bS=4.2,xS=.1,SS=.238,CS=.095,wS=1.36;function TS(e,t,n,r){let i=Math.imul(e|0,0x9e3779b1)^Math.imul(t|0,0x85ebca6b)^Math.imul(n|0,0xc2b2ae35)^Math.imul(r|0,668265263);return i^=i>>>16,i=Math.imul(i,0x7feb352d),i^=i>>>15,i=Math.imul(i,0x846ca68b),(i^=i>>>16)>>>0}function ES(e){return e/4294967296}function eC(e,t){return Math.hypot((e+.5)*ly,(t+.5)*ly)}function tC(e,t){let n=e.getAttribute(`position`).count,r=new Float32Array(n*3);for(let e=0;e<n;e++)r[e*3]=t.r,r[e*3+1]=t.g,r[e*3+2]=t.b;e.setAttribute(`color`,new io(r,3))}function nC(e){let t=u2(e.map(e=>e.index?e.toNonIndexed():e),!1);if(!t)throw Error(`PedestrianSystem: geometry merge failed`);return t.computeBoundingSphere(),t}function rC(){let e=[],t=new U(4020582),n=new U(0xc69977),r=new U(3286558),i=(t,n,r)=>{t.translate(0,r,0),tC(t,n),e.push(t)};return i(new ml(.36,.56,.22),t,1.14),i(new gl(.05,.06,.12,6),n,1.45),i(new lf(.115,7,5),n,1.55),i(new lf(.122,7,2,0,Math.PI*2,0,Math.PI*.36),r,1.56),nC(e)}function iC(){let e=[],t=new ml(.095,.58,.105);t.translate(0,-.29,0),tC(t,new U(4020582)),e.push(t);let n=new ml(.08,.1,.09);return n.translate(0,-.62,0),tC(n,new U(0xc69977)),e.push(n),nC(e)}function aC(){let e=[],t=new ml(.14,.78,.15);t.translate(0,-.39,0),tC(t,new U(2896187)),e.push(t);let n=new ml(.145,.08,.26);return n.translate(0,-.82,.04),tC(n,new U(2104602)),e.push(n),nC(e)}function oC(e,t){let n=e.data.roads[t];if(!n)return null;let r=n.p;if(!r||r.length<2)return null;let i=e.tx*ly,a=e.tz*ly,o=new Float32Array(r.length*2),s=0,c=0,l=0;for(let e=0;e<r.length;e++){let t=r[e],n=t[0],u=t[1];if(Number.isFinite(n)&&Number.isFinite(u)){if(s>0){let e=n-c,t=u-l;if(e*e+t*t<1e-4)continue}o[s*2]=i+n,o[s*2+1]=a+u,c=n,l=u,s++}}if(s<2)return null;let u=o.subarray(0,s*2),d=new Float32Array(s),f=0;for(let e=1;e<s;e++){let t=u[e*2]-u[e*2-2],n=u[e*2+1]-u[e*2-1];f+=Math.hypot(t,n),d[e]=f}return f<hS?null:{pts:u,cum:d,n:s,total:f}}var sC=class{root=new hi;scene;terrain;material;geometries=[];bodyMesh;armMesh;legMesh;dummy=new mi;scratchColor=new U;currentTiles=new Map;scratchTiles=new Map;candidateCache=new Map;walkers=[];count=0;enabled=!0;disposed=!1;stats={people:0,drawCalls:0};constructor(e,t){this.scene=e,this.terrain=t,this.root.name=`BIKE_MOSCOW_PEDESTRIANS`,this.root.visible=!1,this.dummy.rotation.order=`YXZ`;let n=rC(),r=iC(),i=aC();this.geometries.push(n,r,i),this.material=new Cf({vertexColors:!0}),this.bodyMesh=new nl(n,this.material,120),this.armMesh=new nl(r,this.material,240),this.legMesh=new nl(i,this.material,240),this.bodyMesh.name=`pedestrians_body`,this.armMesh.name=`pedestrians_arms`,this.legMesh.name=`pedestrians_legs`;for(let e of[this.bodyMesh,this.armMesh,this.legMesh])e.instanceMatrix.setUsage(_t),e.frustumCulled=!1,e.castShadow=!1,e.receiveShadow=!1,e.count=0,this.root.add(e);e.add(this.root)}syncTiles(e){if(this.disposed)return;let t=this.scratchTiles;t.clear();let n=!1;for(let r of e){if(!r)continue;let e=r.key;t.has(e)||(t.set(e,r),this.currentTiles.get(e)!==r&&(n=!0))}if(t.size!==this.currentTiles.size&&(n=!0),!n){for(let e of this.currentTiles.keys())if(!t.has(e)){n=!0;break}}if(n){this.scratchTiles=this.currentTiles,this.currentTiles=t,this.scratchTiles.clear();for(let e of this.candidateCache.keys())this.currentTiles.has(e)||this.candidateCache.delete(e);this.rebuild()}}setEnabled(e){if(this.disposed)return;this.enabled=!!e;let t=this.enabled&&this.count>0;this.root.visible=t,this.stats.drawCalls=t?3:0}getStats(){return this.stats}update(e){if(this.disposed||!this.enabled||this.count===0||!Number.isFinite(e)||e<=0)return;let t=Math.min(e,xS),n=this.walkers;for(let e=0;e<this.count;e++){let r=n[e],i=r.path,a=r.dist+r.speed*t;a>=i.total&&(a%=i.total),r.dist=a;let o=i.pts,s=i.cum,c=i.n,l=r.seg;for(a<s[l]&&(l=0);l<c-2&&a>=s[l+1];)l++;r.seg=l;let u=l*2,d=s[l+1]-s[l],f=d>0?(a-s[l])/d:0,p=o[u],m=o[u+1],h=o[u+2],g=o[u+3];r.x=p+(h-p)*f,r.z=m+(g-m)*f,r.y=this.terrain.heightAt(r.x,r.z);let _=Math.atan2(h-p,g-m)-r.yaw;_>Math.PI?_-=Math.PI*2:_<-Math.PI&&(_+=Math.PI*2),r.yaw+=_*Math.min(1,t*9),r.phase+=r.speed*t*bS,r.phase>Math.PI*2&&(r.phase-=Math.PI*2)}this.writeMatrices()}dispose(){if(!this.disposed){this.disposed=!0,this.enabled=!1,this.count=0,this.walkers=[],this.root.removeFromParent(),this.scene.remove(this.root),this.bodyMesh.count=0,this.armMesh.count=0,this.legMesh.count=0,this.bodyMesh.dispose(),this.armMesh.dispose(),this.legMesh.dispose();for(let e of this.geometries)e.dispose();this.material.dispose(),this.currentTiles.clear(),this.scratchTiles.clear(),this.candidateCache.clear(),this.stats.people=0,this.stats.drawCalls=0}}rebuild(){let e=[];for(let t of this.currentTiles.values())eC(t.tx,t.tz)<=pS&&e.push(t);e.sort((e,t)=>eC(e.tx,e.tz)-eC(t.tx,t.tz)||(e.key<t.key?-1:+(e.key>t.key)));let t=[];for(let n of e){let e=this.candidateCache.get(n.key);e&&e.tile===n||(e={tile:n,list:this.candidatesFor(n)},this.candidateCache.set(n.key,e)),t.push(e.list)}let n=[],r=0,i=!0;for(;i&&n.length<120&&r<mS;){i=!1;for(let a=0;a<e.length&&n.length<120;a++){let e=t[a];r<e.length&&(n.push(e[r]),i=!0)}r++}let a=[],o=new Map;for(let e of n){let t=o.get(e.tile);t||(t=new Map,o.set(e.tile,t));let n=t.get(e.road);if(n===void 0){let r=oC(e.tile,e.road);if(!r)continue;n=r,t.set(e.road,n)}if(a.length>=120)break;a.push(this.makeWalker(n,e))}this.walkers=a,this.count=a.length,this.bodyMesh.count=this.count,this.armMesh.count=this.count*2,this.legMesh.count=this.count*2,this.count>0&&(this.writeInstanceColors(),this.writeMatrices()),this.root.visible=this.enabled&&this.count>0,this.stats.people=this.count,this.stats.drawCalls=this.root.visible?3:0}candidatesFor(e){let t=[],n=e.data.roads;if(!n)return t;for(let r=0;r<n.length;r++){let i=n[r],a=i.c|0;if(a!==8&&a!==9&&a!==11)continue;let o=i.p;if(!o||o.length<2)continue;let s=0;for(let e=1;e<o.length;e++){let t=o[e][0]-o[e-1][0],n=o[e][1]-o[e-1][1];Number.isFinite(t)&&Number.isFinite(n)&&(s+=Math.hypot(t,n))}if(s<hS)continue;let c=1+(s>=160?2:+(s>=60));for(let n=0;n<c;n++){let i=r*4+n,a=TS(e.tx,e.tz,i,7),o=TS(e.tx,e.tz,i,17),c=TS(e.tx,e.tz,i,29),l=TS(e.tx,e.tz,i,43),u=TS(e.tx,e.tz,i,59),d=TS(e.tx,e.tz,i,71);t.push({tile:e,road:r,start:ES(o)*s,speed:1.05+ES(c)*.5,scale:.9+ES(l)*.16,phase:ES(u)*Math.PI*2,order:a,tint:ES(d)})}}return t.sort((e,t)=>e.order-t.order),t}makeWalker(e,t){let n={path:e,dist:t.start,seg:0,speed:t.speed,scale:t.scale,phase:t.phase,tint:t.tint,x:0,y:0,z:0,yaw:0},{pts:r,cum:i,n:a}=e,o=0;for(;o<a-2&&n.dist>=i[o+1];)o++;n.seg=o;let s=o*2,c=i[o+1]-i[o],l=c>0?(n.dist-i[o])/c:0;return n.x=r[s]+(r[s+2]-r[s])*l,n.z=r[s+1]+(r[s+3]-r[s+1])*l,n.y=this.terrain.heightAt(n.x,n.z),n.yaw=Math.atan2(r[s+2]-r[s],r[s+3]-r[s+1]),n}writeInstanceColors(){let e=this.scratchColor;for(let t=0;t<this.count;t++){let n=this.walkers[t].tint,r=Math.floor(n*3)%3,i=.86+n*9973%1*.24,a=r===0?1.04:r===1?.94:1,o=r===0||r===1?.98:1,s=r===0?.9:r===1?1.05:1;e.setRGB(i*a,i*o,i*s),this.bodyMesh.setColorAt(t,e),this.armMesh.setColorAt(t*2,e),this.armMesh.setColorAt(t*2+1,e),this.legMesh.setColorAt(t*2,e),this.legMesh.setColorAt(t*2+1,e)}this.bodyMesh.instanceColor&&(this.bodyMesh.instanceColor.needsUpdate=!0),this.armMesh.instanceColor&&(this.armMesh.instanceColor.needsUpdate=!0),this.legMesh.instanceColor&&(this.legMesh.instanceColor.needsUpdate=!0)}writeMatrices(){let e=this.dummy;for(let t=0;t<this.count;t++){let n=this.walkers[t],r=n.scale,i=Math.sin(n.phase),a=vS*i,o=n.y+gS-_S*(1-Math.cos(a))*r,s=Math.cos(n.yaw),c=Math.sin(n.yaw);e.position.set(n.x,o,n.z),e.rotation.set(0,n.yaw,0),e.scale.setScalar(r),e.updateMatrix(),this.bodyMesh.setMatrixAt(t,e.matrix);for(let i=0;i<2;i++){let l=(i===0?-.095:CS)*r;e.position.set(n.x+l*s,o+_S*r,n.z-l*c),e.rotation.set(i===0?a:-a,n.yaw,0),e.updateMatrix(),this.legMesh.setMatrixAt(t*2+i,e.matrix)}for(let a=0;a<2;a++){let l=(a===0?-.238:SS)*r;e.position.set(n.x+l*s,o+wS*r,n.z-l*c),e.rotation.set(a===0?-.27*i:yS*i,n.yaw,0),e.updateMatrix(),this.armMesh.setMatrixAt(t*2+a,e.matrix)}}this.bodyMesh.instanceMatrix.needsUpdate=!0,this.armMesh.instanceMatrix.needsUpdate=!0,this.legMesh.instanceMatrix.needsUpdate=!0}},cC=document.getElementById(`view`),lC=document.getElementById(`ui`),uC=typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches,dC=new URLSearchParams(location.search),fC=dC.get(`view`)===`third`?`third`:`first`,pC=dC.get(`quality`)===`low`||uC,$=new g9(lC,{onBeginAt:e=>{ET(e)},onToggleView:()=>cT(),onToggleAudio:()=>(TC=!TC,sT(),CC?.setMuted(TC),$.setAudioMuted(TC),$.toast(TC?`Звук выключен`:`Звук включён`),void 0),onShare:()=>{bT()},onRecover:()=>pT(),onOpenMap:()=>uT(),onRouteTo:e=>{hT(e)},onClearRoute:()=>mT(),onCycleTime:()=>fT(),onUserGesture:()=>sT()});$.showLoader(`Загружаем карту Москвы…`);var mC=`boot`,hC=fC,gC,_C,vC,yC,bC,xC=null,SC=null,CC=null,wC=!1,TC=!1,EC=null,ew=null,tw=0,nw=new a5(cC),rw=new n5,iw=rw.camera,aw=new Cx,ow=new c5,sw=new s5,cw=new v9,lw=null,uw=null,dw=``,fw=0,pw=`Красная площадь`,mw=``,hw={x:0,z:0},gw=null,_w=Math.min(window.devicePixelRatio||1,pC?1:1.75),vw=60,yw=0,bw=performance.now(),xw=0,Sw=0,Cw=performance.now(),ww=0,Tw=0,Ew=0,eT=0,tT=-1,nT=0,rT=0,iT,aT=new Promise(e=>{iT=e}),oT=!1;function sT(){CC||(CC=new i9).setMuted(TC),wC||(wC=!0,CC.start().then(()=>CC?.setMuted(TC)))}function cT(){mC===`ride`&&(hC=hC===`first`?`third`:`first`,rw.setView(hC),$.setViewMode(hC),SC?.setVisibleRider?.(hC===`third`),$.toast(hC===`first`?`Вид от первого лица`:`Вид от третьего лица`))}function lT(e){hC=e,rw.setView(hC),$.setViewMode(hC)}function uT(){if(mC!==`ride`||$.modal===`map`)return;nw.exitLock(),$.openMap();let e=()=>{if($.modal!==`map`)return;let e=document.getElementById(`bigmap-canvas`);e&&cw.drawBig(e,bC,aw.state.x,aw.state.z,aw.state.yaw)};requestAnimationFrame(e),window.setTimeout(e,900),window.setTimeout(e,2400)}function dT(e){return e===`golden`?`Золотой час`:e===`night`?`Ночь`:`День`}function fT(){if(!xC)return;let e=xC.cycle();$.setTimeLabel(e),$.toast(`Время суток: `+dT(e)),$.modal===`menu`&&$.openMenu(dT(e))}function pT(){mC!==`ride`||$.isModalOpen()||(aw.recover(yC)?(rw.resetLook(),$.toast(`Вернулись на свободное место`)):$.toast(`Свободное место не найдено — попробуйте ещё раз`))}function mT(){fw++,uw=null,dw=``,cw.setRoute(null),$.setRoute(null)}async function hT(e){if(mC!==`ride`)return;let t=++fw;$.toast(`Строим маршрут до `+e.name+`…`,1200);try{let n=await s9();if(t!==fw||mC!==`ride`)return;let[r,i]=_y(e.lat,e.lon),a=l9(n,aw.state.x,aw.state.z,r,i);if(!a){$.toast(`Не удалось построить маршрут до этого места`);return}uw=a,dw=e.name,cw.setRoute(a.path),$.setRoute({name:e.name,distance:a.distance,snap:a.startSnap}),$.toast(`Маршрут: `+(a.distance/1e3).toFixed(1)+` км до «`+e.name+`» · линия на миникарте`,3200)}catch(e){console.warn(`route planner`,e),t===fw&&$.toast(`Не удалось загрузить дорожный граф`)}}function gT(e,t,n){let r=n,i=null;for(let n of Sy){let a=by(e,t,n.lat,n.lon);a<r&&(r=a,i=n.ru)}return i}function _T(){let e=Number(dC.get(`lat`)),t=Number(dC.get(`lon`));if(!Number.isFinite(e)||!Number.isFinite(t)||e<55.2||e>56.3||t<36.8||t>38.5)return null;let n=dC.get(`h`),r=n===null?NaN:Number(n),i=gT(e,t,600);if(!i){let n=400;for(let r of xy){let a=by(e,t,r.lat,r.lon);a<n&&(n=a,i=r.ru)}}return{lat:e,lon:t,name:i||`Ваше место`,heading:Number.isFinite(r)?r:void 0}}function vT(e){return(-e*180/Math.PI%360+360)%360}function yT(){if(mC!==`ride`)return;let e=vy(aw.state.x,aw.state.z),t=new URL(location.href);t.searchParams.set(`lat`,e.lat.toFixed(5)),t.searchParams.set(`lon`,e.lon.toFixed(5)),t.searchParams.set(`h`,vT(aw.state.yaw).toFixed(1)),t.searchParams.set(`view`,hC);try{history.replaceState(null,``,t.toString())}catch{}}async function bT(){yT();let e=location.href;try{await navigator.clipboard.writeText(e),$.toast(`Ссылка на это место скопирована`)}catch{$.toast(`Скопируйте адрес из строки браузера`)}}function xT(e,t,n,r,i,a){let o=i-n,s=a-r,c=o*o+s*s;if(c<1e-9)return(e-n)**2+(t-r)**2;let l=((e-n)*o+(t-r)*s)/c;l=Math.max(0,Math.min(1,l));let u=n+o*l,d=r+s*l;return(e-u)**2+(t-d)**2}function ST(e,t){let n=2025,r=null;for(let i of bC.tiles.values()){let a=i.tx*1024,o=i.tz*1024;if(!(a>e+330||a+1024<e-330||o>t+330||o+1024<t-330)){for(let s of i.data.roads)if(!(!s.n||s.p.length<2))for(let i=0;i<s.p.length-1;i++){let c=xT(e,t,s.p[i][0]+a,s.p[i][1]+o,s.p[i+1][0]+a,s.p[i+1][1]+o);c<n&&(n=c,r=s.n)}}}return r}function CT(e,t){let n=vy(e,t),r=gT(n.lat,n.lon,360);if(r)return r;let i=ST(e,t);if(i)return i;let a=260,o=null;for(let e of xy){let t=by(n.lat,n.lon,e.lat,e.lon);t<a&&(a=t,o=e.ru)}return o||`Москва`}function wT(){if(!SC)return;let e=aw.state,t=mC===`landing`||mC===`ride`;if(SC.root.visible=t,!t)return;let n=vC.heightAt(e.x,e.z);SC.root.position.set(e.x,n+.012,e.z),SC.root.rotation.order=`YXZ`,SC.root.rotation.set(0,e.yaw,e.lean),SC.setSteer(e.steer*.62),SC.setWheelSpin(e.distance),SC.setPedaling(mC===`ride`?nw.throttle:0,Math.abs(e.speed)),SC.setVisibleRider?.(hC===`third`)}function TT(){mC=`ride`,nw.enabled=!0,pw=mw||pw,$.showHud(pw),cw.preloadOverview();{let e=document.getElementById(`minimap-canvas`);e&&cw.drawLocal(e,bC,aw.state.x,aw.state.z,aw.state.yaw,430)}if($.isTouch())try{lw?.dispose(),lw=b9(nw,cC,{onRecover:()=>pT()})}catch(e){console.warn(`touch controls`,e)}SC?.setVisibleRider?.(hC===`third`),yT(),Tw=0,Ew=performance.now();let e=gw;gw=null,e?.()}async function ET(e){if(mC===`wait`||mC===`landing`||mC===`boot`)return;let t=mC,n=pw;mC=`wait`,nw.enabled=!1,nw.exitLock(),$.closeModal(),mT(),ow.cancel(),$.showLoader(`Летим: `+e.name+`…`);let[r,i]=_y(e.lat,e.lon);if(hw={x:r,z:i},await bC.ensureLoadedAround(r,i,1),mC!==`wait`)return;if(!bC.getTileAt(r,i)){mC=t,t===`cover`?$.showCover():($.showHud(n),nw.enabled=!0),$.toast(`Для этого места пока нет данных карты — попробуйте другое`);return}let[a,o]=wx(yC,r,i,350),s=e.heading===void 0?0:-(e.heading*Math.PI/180);if(e.heading===void 0&&Math.hypot(a-r,o-i)>18){let e=r-a,t=i-o;s=Math.atan2(-e,-t)}aw.teleport(a,o,s),hw={x:a,z:o},mw=e.name,pw=e.name;let c=vC.heightAt(r,i);iw.position.set(r-310,c+245,i+325),iw.up.set(0,1,0),iw.lookAt(r,c+24,i),iw.fov=51,iw.updateProjectionMatrix(),iw.updateMatrixWorld();let l=iw.position.clone(),u=iw.quaternion.clone(),d=iw.fov;lT(hC),rw.update(.016,aw.state,vC,yC,!1);let f=iw.position.clone(),p=iw.quaternion.clone(),m=iw.fov;iw.position.copy(l),iw.quaternion.copy(u),iw.fov=d,iw.updateProjectionMatrix(),iw.updateMatrixWorld(),$.showLanding(e.name),ow.begin(iw,f,p,m,t===`cover`?2.75:2.3),mC=`landing`,bC.updateFocus(a,o),await new Promise(e=>{gw=e})}function eE(){gC.setPixelRatio(_w),gC.setSize(window.innerWidth,window.innerHeight,!1),iw.aspect=window.innerWidth/window.innerHeight,iw.updateProjectionMatrix()}function tE(e){requestAnimationFrame(tE);let t=Math.max(.001,(e-Cw)/1e3),n=Math.min(.05,t),r=Math.min(2,t);if(Cw=e,mC===`cover`)sw.update(r,iw,vC),nw.enabled=!1,SC&&(SC.root.visible=!1),xC?.setShadowFocus(sw.centerX,sw.centerZ,vC.heightAt(sw.centerX,sw.centerZ)),e-ww>500&&(bC.updateFocus(sw.centerX,sw.centerZ),ww=e);else if(mC===`landing`){nw.enabled=!1;let t=ow.update(r,iw);wT(),e-ww>500&&(bC.updateFocus(hw.x,hw.z),ww=e),t&&TT()}else if(mC===`ride`){let t=$.isModalOpen();nw.enabled=!0;let[r,i]=nw.consumeLook();(r||i)&&rw.addLook(r,i);let a=t?{throttle:0,brake:!0,back:!1,steer:0,sprint:!1}:{throttle:nw.throttle,brake:nw.brake,back:nw.reverseOrBrake,steer:nw.steer,sprint:nw.sprint},o=oT?{collided:!1,speedKmh:Math.abs(aw.state.speed)*3.6,slope:0,moved:0}:aw.update(n,a,yC,vC,bC.bounds);if(rw.update(n,aw.state,vC,yC,!t),wT(),xC?.setShadowFocus(aw.state.x,aw.state.z,vC.heightAt(aw.state.x,aw.state.z)),CC?.setRiding(Math.abs(aw.state.speed),nw.sprint),e-Tw>650){Tw=e;let t=CT(aw.state.x,aw.state.z);t!==pw&&(pw=t)}if($.updateHud(o.speedKmh,pw),e-eT>110){eT=e;let t=document.getElementById(`minimap-canvas`);t&&cw.drawLocal(t,bC,aw.state.x,aw.state.z,aw.state.yaw,430)}e-Ew>900&&(Ew=e,yT()),o.collided&&Math.abs(aw.state.speed)<.6?nT+=n:nT=Math.max(0,nT-n*2),nT>1.4&&e-rT>8e3&&(rT=e,$.toast(`Застряли? Нажмите R — вернуться на свободное место`,3200)),e-ww>350&&(ww=e,bC.updateFocus(aw.state.x,aw.state.z));let s=+(!nw.pointerLocked&&!$.isTouch()&&!t);s!==tT&&(tT=s,$.setPointerHint(!!s)),nw.brake&&Math.abs(aw.state.speed)>3&&CC?.setRiding(0,!1)}else mC===`wait`&&(nw.enabled=!1,e-ww>500&&(ww=e,bC.updateFocus(hw.x,hw.z)));if(EC&&EC.update(n),ew&&ew.update(n),e-tw>650){tw=e;let t=[...bC.tiles.values()];EC?.syncTiles(t),ew?.syncTiles(t)}xC&&xC.update(n,iw),function(e){e3&&e3.uniforms&&e3.uniforms.time&&(e3.uniforms.time.value=e)}(e/1e3),gC.render(_C,iw),yw++,e-bw>=1e3&&(vw=yw*1e3/(e-bw),yw=0,bw=e,function(e){e<Sw||vw<28&&e-xw>6e3&&_w>.8&&(_w=Math.max(.8,_w-.22),xw=e,eE())}(e))}function nE(){window.__bikeMoscow={ready:aT,getState:()=>{let e=aw.state,t=vy(e.x,e.z);return{phase:mC,view:hC,x:e.x,z:e.z,lat:t.lat,lon:t.lon,yaw:e.yaw,heading:vT(e.yaw),speed:e.speed,speedKmh:Math.abs(e.speed)*3.6,place:pw,modal:$.modal,viewMode:hC,fps:vw,audioMuted:TC,loadedTiles:bC.tiles.size}},worldFingerprint:()=>bC.fingerprint(),getStats:()=>({...bC.getStats(),fps:vw,rendererCalls:gC.info.render.calls,rendererTriangles:gC.info.render.triangles,pixelRatio:gC.getPixelRatio(),phase:mC,view:hC,modal:$.modal,cars:EC?.getStats().cars||0,pedestrians:ew?.getStats().people||0}),teleport:async(e,t,n)=>{await ET({lat:e,lon:t,name:`BIKE MOSCOW QA`,heading:n})},go:async e=>{let t=Sy.find(t=>t.id===e);t&&await ET({lat:t.lat,lon:t.lon,name:t.ru,heading:t.heading,placeId:t.id,blurb:t.blurb})},setView:e=>{lT(e===`third`?`third`:`first`)},setTimePreset:e=>{xC?.applyPreset(e),$.setTimeLabel(e)},isBlockedAt:(e,t,n=.45)=>{let[r,i]=_y(e,t);return yC.isBlocked(r,i,n)},recover:()=>pT(),openMap:()=>uT(),routeTo:async(e,t,n=`QA route`)=>(await hT({lat:e,lon:t,name:n}),window.__bikeMoscow.getRoute()),clearRoute:()=>mT(),getRoute:()=>uw?{name:dw,distance:uw.distance,cost:uw.cost,points:uw.path.length,startSnap:uw.startSnap,endSnap:uw.endSnap,path:uw.path}:null,advance:async(e=5,t={})=>{if(mC!==`ride`)return window.__bikeMoscow.getState();oT=!0;try{let n={throttle:t.throttle??1,brake:!!t.brake,back:!!t.back,steer:t.steer??0,sprint:!!t.sprint},r=Math.max(0,Math.min(300,Number(e)||0));for(;r>.005;){await bC.ensureLoadedAround(aw.state.x,aw.state.z,1);let e=Math.min(2,r),t=Math.max(1,Math.round(e*60));for(let e=0;e<t;e++)aw.update(1/60,n,yC,vC,bC.bounds);r-=e,bC.updateFocus(aw.state.x,aw.state.z)}rw.update(.016,aw.state,vC,yC,!1),wT(),pw=CT(aw.state.x,aw.state.z),$.updateHud(Math.abs(aw.state.speed)*3.6,pw),yT()}finally{oT=!1}return window.__bikeMoscow.getState()},shareUrl:()=>location.href,constants:{origin:{lat:55.7558,lon:37.6173},tileSize:1024,attribution:fy}}}function rE(e){mC===`ride`&&($.isModalOpen()?e===`toggleMap`&&$.modal===`map`&&$.closeModal():e===`toggleView`?cT():e===`toggleMap`?uT():e===`menu`?mC===`ride`&&!$.modal&&(nw.exitLock(),$.openMenu(dT(xC?.preset||`afternoon`))):e===`recover`?pT():e===`bell`&&(sT(),CC?.bell()))}(async function(){try{(gC=new sy({canvas:cC,antialias:!uC,powerPreference:`high-performance`})).setPixelRatio(_w),gC.setSize(window.innerWidth,window.innerHeight,!1),gC.outputColorSpace=ft,gC.toneMapping=4,gC.shadowMap.enabled=!pC,gC.shadowMap.type=1,_C=new wi,_C.background=new U(dy.skyTop),y2(gC.capabilities.getMaxAnisotropy()),iw.aspect=window.innerWidth/window.innerHeight,iw.updateProjectionMatrix(),nE(),vC=await r2(),yC=new l2,bC=new xx(_C,vC,yC),pC&&bC.setViewRadius(1),await bC.init(),await bC.ensureLoadedAround(sw.centerX,sw.centerZ,1),$.setLoaderText(`Расставляем свет и облака…`),xC=new x7(_C,gC),pC&&(gC.shadowMap.enabled=!1,xC.sun.castShadow=!1);let e=dC.get(`time`);(e===`golden`||e===`night`)&&(xC.applyPreset(e),$.setTimeLabel(e)),SC=l7(),SC.root.visible=!1,_C.add(SC.root);try{EC=new fS(_C,vC,{maxCars:pC?42:90}),ew=new sC(_C,vC)}catch(e){console.warn(`ambient life init`,e)}nw.onFirstInteraction=()=>sT(),nw.onAction(rE),window.addEventListener(`resize`,eE),document.addEventListener(`visibilitychange`,()=>{document.hidden||(Cw=performance.now())}),window.addEventListener(`pagehide`,()=>{CC?.dispose()}),sw.update(0,iw,vC),$.showCover(),mC=`cover`,bw=performance.now(),yw=0,Sw=performance.now()+6e3,requestAnimationFrame(tE),bC.loadSearch().then(e=>$.setSearchItems(e.items.filter(e=>{let t=Math.floor(_y(e.lat,e.lon)[0]/1024),n=Math.floor(_y(e.lat,e.lon)[1]/1024);return bC.manifestTiles.has(t+`_`+n)}))).catch(()=>{});let t=_T();t&&window.setTimeout(()=>{ET(t)},650),iT()}catch(e){console.error(`BIKE MOSCOW boot failed`,e);let t=e instanceof Error?e.message:String(e),n=document.getElementById(`ui-shell`);n&&(n.innerHTML=`<div class="loader-screen"><div class="loader-title">Москва<br><em>не открылась</em></div><div class="loader-text">`+t.replace(/[<>&]/g,``)+`</div><button class="btn primary" onclick="location.reload()">Попробовать снова</button></div>`),iT()}})();