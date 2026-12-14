(function(){
/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
let e=1e3,t=1001,n=1002,r=1006,i=1008,a=2300,o=2301,s=2302,c=2303,l=2400,u=2401,d=2402,f=`srgb`,p=`srgb-linear`,m=`linear`,h=2e3;function g(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function _(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}let v={};function y(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function b(...e){e=y(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function x(...e){e=y(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function S(...e){let t=e.join(` `);t in v||(v[t]=!0,b(...e))}var C=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}};let w=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`);Math.PI/180,180/Math.PI;function T(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(w[e&255]+w[e>>8&255]+w[e>>16&255]+w[e>>24&255]+`-`+w[t&255]+w[t>>8&255]+`-`+w[t>>16&15|64]+w[t>>24&255]+`-`+w[n&63|128]+w[n>>8&255]+`-`+w[n>>16&255]+w[n>>24&255]+w[r&255]+w[r>>8&255]+w[r>>16&255]+w[r>>24&255]).toLowerCase()}function E(e,t,n){return Math.max(t,Math.min(n,e))}function D(e,t){return(e%t+t)%t}function O(e,t,n){return(1-n)*e+n*t}var k=class e{static{e.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=E(this.x,e.x,t.x),this.y=E(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=E(this.x,e,t),this.y=E(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(E(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(E(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},A=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:b(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(E(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},j=class e{static{e.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(N.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(N.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=E(this.x,e.x,t.x),this.y=E(this.y,e.y,t.y),this.z=E(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=E(this.x,e,t),this.y=E(this.y,e,t),this.z=E(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(E(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return M.copy(this).projectOnVector(e),this.sub(M)}reflect(e){return this.sub(M.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(E(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};let M=new j,N=new A;var P=class e{static{e.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return S(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(F.makeScale(e,t)),this}rotate(e){return S(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(F.makeRotation(-e)),this}translate(e,t){return S(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(F.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};let F=new P,ee=new P().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),I=new P().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function L(){let e={enabled:!0,workingColorSpace:p,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n?e:(this.spaces[t].transfer===`srgb`&&(e.r=z(e.r),e.g=z(e.g),e.b=z(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=te(e.r),e.g=te(e.g),e.b=te(e.b)),e)},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?m:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return S(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return S(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[p]:{primaries:t,whitePoint:r,transfer:m,toXYZ:ee,fromXYZ:I,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:f},outputColorSpaceConfig:{drawingBufferColorSpace:f}},[f]:{primaries:t,whitePoint:r,transfer:`srgb`,toXYZ:ee,fromXYZ:I,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:f}}}),e}let R=L();function z(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function te(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}let B;var ne=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{B===void 0&&(B=_(`canvas`)),B.width=e.width,B.height=e.height;let t=B.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=B}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=_(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=z(i[e]/255)*255;return n.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(z(t[e]/255)*255):t[e]=z(t[e]);return{data:t,width:e.width,height:e.height}}else return b(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}};let re=0;var ie=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:re++}),this.uuid=T(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ae(r[t].image)):e.push(ae(r[t]))}else e=ae(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ae(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ne.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(b(`Texture: Unable to serialize Texture.`),{})}let oe=0,se=new j;var ce=class a extends C{constructor(e=a.DEFAULT_IMAGE,n=a.DEFAULT_MAPPING,o=t,s=t,c=r,l=i,u=1023,d=1009,f=a.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:oe++}),this.uuid=T(),this.name=``,this.source=new ie(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=o,this.wrapT=s,this.magFilter=c,this.minFilter=l,this.anisotropy=f,this.format=u,this.internalFormat=null,this.type=d,this.offset=new k(0,0),this.repeat=new k(1,1),this.center=new k(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new P,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(se).x}get height(){return this.source.getSize(se).y}get depth(){return this.source.getSize(se).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){b(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){b(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x);break}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y);break}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ce.DEFAULT_IMAGE=null,ce.DEFAULT_MAPPING=300,ce.DEFAULT_ANISOTROPY=1,class e{static{e.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=E(this.x,e.x,t.x),this.y=E(this.y,e.y,t.y),this.z=E(this.z,e.z,t.z),this.w=E(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=E(this.x,e,t),this.y=E(this.y,e,t),this.z=E(this.z,e,t),this.w=E(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(E(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};var le=class e{static{e.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ue.setFromMatrixColumn(e,0).length(),i=1/ue.setFromMatrixColumn(e,1).length(),a=1/ue.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fe,e,pe)}lookAt(e,t,n){let r=this.elements;return ge.subVectors(e,t),ge.lengthSq()===0&&(ge.z=1),ge.normalize(),me.crossVectors(n,ge),me.lengthSq()===0&&(Math.abs(n.z)===1?ge.x+=1e-4:ge.z+=1e-4,ge.normalize(),me.crossVectors(n,ge)),me.normalize(),he.crossVectors(ge,me),r[0]=me.x,r[4]=he.x,r[8]=ge.x,r[1]=me.y,r[5]=he.y,r[9]=ge.y,r[2]=me.z,r[6]=he.z,r[10]=ge.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],ee=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*ee,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*ee,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*ee,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ue.set(r[0],r[1],r[2]).length(),o=ue.set(r[4],r[5],r[6]).length(),s=ue.set(r[8],r[9],r[10]).length();i<0&&(a=-a),de.copy(this);let c=1/a,l=1/o,u=1/s;return de.elements[0]*=c,de.elements[1]*=c,de.elements[2]*=c,de.elements[4]*=l,de.elements[5]*=l,de.elements[6]*=l,de.elements[8]*=u,de.elements[9]*=u,de.elements[10]*=u,t.setFromRotationMatrix(de),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=h,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=h,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};let ue=new j,de=new le,fe=new j(0,0,0),pe=new j(1,1,1),me=new j,he=new j,ge=new j,_e=new le,ve=new A;var ye=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(E(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-E(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(E(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-E(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(E(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-E(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:b(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _e.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_e,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ve.setFromEuler(this),this.setFromQuaternion(ve,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ye.DEFAULT_ORDER=`XYZ`;var be=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!=0}};let xe=0,Se=new j,Ce=new A,we=new le,Te=new j,Ee=new j,De=new j,Oe=new A,ke=new j(1,0,0),Ae=new j(0,1,0),je=new j(0,0,1),Me={type:`added`},Ne={type:`removed`},Pe={type:`childadded`,child:null},Fe={type:`childremoved`,child:null};var Ie=class e extends C{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xe++}),this.uuid=T(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new j,n=new ye,r=new A,i=new j(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new le},normalMatrix:{value:new P}}),this.matrix=new le,this.matrixWorld=new le,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new be,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ce.setFromAxisAngle(e,t),this.quaternion.multiply(Ce),this}rotateOnWorldAxis(e,t){return Ce.setFromAxisAngle(e,t),this.quaternion.premultiply(Ce),this}rotateX(e){return this.rotateOnAxis(ke,e)}rotateY(e){return this.rotateOnAxis(Ae,e)}rotateZ(e){return this.rotateOnAxis(je,e)}translateOnAxis(e,t){return Se.copy(e).applyQuaternion(this.quaternion),this.position.add(Se.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ke,e)}translateY(e){return this.translateOnAxis(Ae,e)}translateZ(e){return this.translateOnAxis(je,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(we.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Te.copy(e):Te.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ee.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?we.lookAt(Ee,Te,this.up):we.lookAt(Te,Ee,this.up),this.quaternion.setFromRotationMatrix(we),r&&(we.extractRotation(r.matrixWorld),Ce.setFromRotationMatrix(we),this.quaternion.premultiply(Ce.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(x(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Me),Pe.child=e,this.dispatchEvent(Pe),Pe.child=null):x(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ne),Fe.child=e,this.dispatchEvent(Fe),Fe.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),we.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),we.multiply(e.parent.matrixWorld)),e.applyMatrix4(we),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Me),Pe.child=e,this.dispatchEvent(Pe),Pe.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ee,e,De),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ee,Oe,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),this.static!==!1&&(r.static=this.static),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material);if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};Ie.DEFAULT_UP=new j(0,1,0),Ie.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ie.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;let Le={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Re={h:0,s:0,l:0},ze={h:0,s:0,l:0};function Be(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Ve=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=f){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,R.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=R.workingColorSpace){return this.r=e,this.g=t,this.b=n,R.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=R.workingColorSpace){if(e=D(e,1),t=E(t,0,1),n=E(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Be(i,r,e+1/3),this.g=Be(i,r,e),this.b=Be(i,r,e-1/3)}return R.colorSpaceToWorking(this,r),this}setStyle(e,t=f){function n(t){t!==void 0&&parseFloat(t)<1&&b(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:b(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);b(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=f){let n=Le[e.toLowerCase()];return n===void 0?b(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=z(e.r),this.g=z(e.g),this.b=z(e.b),this}copyLinearToSRGB(e){return this.r=te(e.r),this.g=te(e.g),this.b=te(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=f){return R.workingToColorSpace(He.copy(this),e),Math.round(E(He.r*255,0,255))*65536+Math.round(E(He.g*255,0,255))*256+Math.round(E(He.b*255,0,255))}getHexString(e=f){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=R.workingColorSpace){R.workingToColorSpace(He.copy(this),t);let n=He.r,r=He.g,i=He.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4;break}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=R.workingColorSpace){return R.workingToColorSpace(He.copy(this),t),e.r=He.r,e.g=He.g,e.b=He.b,e}getStyle(e=f){R.workingToColorSpace(He.copy(this),e);let t=He.r,n=He.g,r=He.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Re),this.setHSL(Re.h+e,Re.s+t,Re.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Re),e.getHSL(ze);let n=O(Re.h,ze.h,t),r=O(Re.s,ze.s,t),i=O(Re.l,ze.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}};let He=new Ve;Ve.NAMES=Le;var Ue=class extends ce{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};function We(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Ke(i))i.isRenderTargetTexture?(b(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i))if(Ke(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice();else t[n][r]=i}}return t}function Ge(e){let t={};for(let n=0;n<e.length;n++){let r=We(e[n]);for(let e in r)t[e]=r[e]}return t}function Ke(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function qe(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}var Je=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Ye=class extends Je{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:l,endingEnd:l}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case u:i=e,o=2*t-n;break;case d:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case u:a=e,s=2*n-t;break;case d:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Xe=class extends Je{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Ze=class extends Je{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Qe=class extends Je{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=(n-t)/(r-t),S,C,w,T,E;for(let e=0;e<8;e++){S=x*x,C=S*x,w=1-x,T=w*w,E=T*w;let e=E*t+3*T*x*g+3*w*S*y+C*r-n;if(Math.abs(e)<1e-10)break;let i=3*T*(g-t)+6*w*x*(y-g)+3*S*(r-y);if(Math.abs(i)<1e-10)break;x-=e/i,x=Math.max(0,Math.min(1,x))}i[p]=E*o+3*T*x*_+3*w*S*b+C*m}return i}},$e=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=qe(t,this.TimeBufferType),this.values=qe(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:qe(e.times,Array),values:qe(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Ze(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Xe(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ye(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Qe(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case a:t=this.InterpolantFactoryMethodDiscrete;break;case o:t=this.InterpolantFactoryMethodLinear;break;case s:t=this.InterpolantFactoryMethodSmooth;break;case c:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t);return b(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return a;case this.InterpolantFactoryMethodLinear:return o;case this.InterpolantFactoryMethodSmooth:return s;case this.InterpolantFactoryMethodBezier:return c}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(x(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(x(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){x(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){x(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&g(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){x(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===s,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0]))if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};$e.prototype.ValueTypeName=``,$e.prototype.TimeBufferType=Float32Array,$e.prototype.ValueBufferType=Float32Array,$e.prototype.DefaultInterpolation=o;var et=class extends $e{constructor(e,t,n){super(e,t,n)}};et.prototype.ValueTypeName=`bool`,et.prototype.ValueBufferType=Array,et.prototype.DefaultInterpolation=a,et.prototype.InterpolantFactoryMethodLinear=void 0,et.prototype.InterpolantFactoryMethodSmooth=void 0;var tt=class extends $e{constructor(e,t,n,r){super(e,t,n,r)}};tt.prototype.ValueTypeName=`color`;var nt=class extends $e{constructor(e,t,n,r){super(e,t,n,r)}};nt.prototype.ValueTypeName=`number`;var rt=class extends Je{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)A.slerpFlat(i,0,a,c-o,a,c,s);return i}},it=class extends $e{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new rt(this.times,this.values,this.getValueSize(),e)}};it.prototype.ValueTypeName=`quaternion`,it.prototype.InterpolantFactoryMethodSmooth=void 0;var at=class extends $e{constructor(e,t,n){super(e,t,n)}};at.prototype.ValueTypeName=`string`,at.prototype.ValueBufferType=Array,at.prototype.DefaultInterpolation=a,at.prototype.InterpolantFactoryMethodLinear=void 0,at.prototype.InterpolantFactoryMethodSmooth=void 0;var ot=class extends $e{constructor(e,t,n,r){super(e,t,n,r)}};ot.prototype.ValueTypeName=`vector`;let st=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}};var ct=class{constructor(e){this.manager=e===void 0?st:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ct.DEFAULT_MATERIAL_NAME=`__DEFAULT`;let lt=RegExp(`[\\[\\]\\.:\\/]`,`g`),ut=RegExp(`^((?:[^\\[\\]\\.:\\/]+[\\/:])*)([^\\[\\]:\\/]+)?(?:\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?)?\\.([^\\[\\]\\.:\\/]+)(?:\\[(.+)\\])?$`),dt=[`material`,`materials`,`bones`,`map`];var ft=class{constructor(e,t,n){let r=n||pt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},pt=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(lt,``)}static parseTrackName(e){let t=ut.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);dt.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){b(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){x(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){x(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){x(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){x(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){x(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){x(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){x(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;x(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){x(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){x(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};pt.Composite=ft,pt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},pt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},pt.prototype.GetterByBindingType=[pt.prototype._getValue_direct,pt.prototype._getValue_array,pt.prototype._getValue_arrayElement,pt.prototype._getValue_toArray],pt.prototype.SetterByBindingTypeAndVersioning=[[pt.prototype._setValue_direct,pt.prototype._setValue_direct_setNeedsUpdate,pt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_array,pt.prototype._setValue_array_setNeedsUpdate,pt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_arrayElement,pt.prototype._setValue_arrayElement_setNeedsUpdate,pt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pt.prototype._setValue_fromArray,pt.prototype._setValue_fromArray_setNeedsUpdate,pt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class e{static{e.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`185`}})),typeof window<`u`&&(window.__THREE__?b(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`185`);
/**
* @license
* Copyright 2010-2026 Three.js Authors
* SPDX-License-Identifier: MIT
*/
let V={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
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
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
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
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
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
		return vec3( texture2D( gradientMap, coord ).r );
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
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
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
#endif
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
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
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
		float roughness = material.clearcoatRoughness;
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
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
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
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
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
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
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
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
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
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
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
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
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
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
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
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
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
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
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
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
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
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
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
			float depth = textureCube( shadowMap, bd3D ).r;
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
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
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
#include <cube_uv_reflection_fragment>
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
#include <cube_uv_reflection_fragment>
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <cube_uv_reflection_fragment>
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
}`},H={common:{diffuse:{value:new Ve(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new P},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new P}},envmap:{envMap:{value:null},envMapRotation:{value:new P},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new P}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new P}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new P},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new P},normalScale:{value:new k(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new P},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new P}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new P}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new P}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ve(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new j},probesMax:{value:new j},probesResolution:{value:new j}},points:{diffuse:{value:new Ve(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0},uvTransform:{value:new P}},sprite:{diffuse:{value:new Ve(16777215)},opacity:{value:1},center:{value:new k(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new P},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0}}},mt={basic:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:V.meshbasic_vert,fragmentShader:V.meshbasic_frag},lambert:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new Ve(0)},envMapIntensity:{value:1}}]),vertexShader:V.meshlambert_vert,fragmentShader:V.meshlambert_frag},phong:{uniforms:Ge([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new Ve(0)},specular:{value:new Ve(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:V.meshphong_vert,fragmentShader:V.meshphong_frag},standard:{uniforms:Ge([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new Ve(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag},toon:{uniforms:Ge([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new Ve(0)}}]),vertexShader:V.meshtoon_vert,fragmentShader:V.meshtoon_frag},matcap:{uniforms:Ge([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:V.meshmatcap_vert,fragmentShader:V.meshmatcap_frag},points:{uniforms:Ge([H.points,H.fog]),vertexShader:V.points_vert,fragmentShader:V.points_frag},dashed:{uniforms:Ge([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:V.linedashed_vert,fragmentShader:V.linedashed_frag},depth:{uniforms:Ge([H.common,H.displacementmap]),vertexShader:V.depth_vert,fragmentShader:V.depth_frag},normal:{uniforms:Ge([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:V.meshnormal_vert,fragmentShader:V.meshnormal_frag},sprite:{uniforms:Ge([H.sprite,H.fog]),vertexShader:V.sprite_vert,fragmentShader:V.sprite_frag},background:{uniforms:{uvTransform:{value:new P},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:V.background_vert,fragmentShader:V.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new P}},vertexShader:V.backgroundCube_vert,fragmentShader:V.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:V.cube_vert,fragmentShader:V.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:V.equirect_vert,fragmentShader:V.equirect_frag},distance:{uniforms:Ge([H.common,H.displacementmap,{referencePosition:{value:new j},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:V.distance_vert,fragmentShader:V.distance_frag},shadow:{uniforms:Ge([H.lights,H.fog,{color:{value:new Ve(0)},opacity:{value:1}}]),vertexShader:V.shadow_vert,fragmentShader:V.shadow_frag}};mt.physical={uniforms:Ge([mt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new P},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new P},clearcoatNormalScale:{value:new k(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new P},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new P},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new P},sheen:{value:0},sheenColor:{value:new Ve(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new P},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new P},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new P},transmissionSamplerSize:{value:new k},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new P},attenuationDistance:{value:0},attenuationColor:{value:new Ve(0)},specularColor:{value:new Ve(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new P},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new P},anisotropyVector:{value:new k},anisotropyMap:{value:null},anisotropyMapTransform:{value:new P}}]),vertexShader:V.meshphysical_vert,fragmentShader:V.meshphysical_frag},new P().set(-1,0,0,0,1,0,0,0,1),new P().set(-1,0,0,0,1,0,0,0,1),new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let ht=function(e){return e[e.Asphalt=0]=`Asphalt`,e[e.Dirt=1]=`Dirt`,e[e.Grass=2]=`Grass`,e[e.Gravel=3]=`Gravel`,e[e.Sand=4]=`Sand`,e[e.Water=5]=`Water`,e[e.Kerb=6]=`Kerb`,e}({}),gt=(e,t,n)=>e<t?t:e>n?n:e,U=(e,t,n)=>{let r=gt((n-e)/(t-e),0,1);return r*r*(3-2*r)};Math.PI*2;let W=Math.PI*2,G=e=>e<0?0:e>1?1:e,K=(e,t,n)=>e+(t-e)*n,q=(e,t,n)=>{let r=e===t?n<e?0:1:G((n-e)/(t-e));return r*r*(3-2*r)},_t=e=>{let t=32;for(;t*2<=e;)t*=2;return t},vt=new Uint8Array(4096);for(let e=0;e<4096;e++){let t=e/4095;vt[e]=Math.round(255*(t<=.0031308?t*12.92:1.055*t**(1/2.4)-.055))}let yt=e=>vt[e<=0?0:e>=1?4095:e*4095|0],bt=4096,xt=new Float32Array(4097);for(let e=0;e<=bt;e++)xt[e]=Math.sin(e/bt*Math.PI*2);function St(e){let t=(e|0)+1831565813;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ct(e,t){let n=Math.imul(t|0,3432918353);return n=n<<15|n>>>17,n=Math.imul(n,461845907),e^=n,e=e<<13|e>>>19,Math.imul(e,5)+3864292196|0}function wt(e){return e^=e>>>16,e=Math.imul(e,2246822507),e^=e>>>13,e=Math.imul(e,3266489909),e^e>>>16|0}function Tt(e,t,n=0){let r=Ct(n|0,e);return r=Ct(r,t),wt(r^8)}function J(e,t,n=0){return(Tt(e,t,n)>>>0)/4294967296}let Et=new Float32Array(256),Dt=new Float32Array(256);for(let e=0;e<256;e++){let t=(e+.5)/256*W;Et[e]=Math.cos(t),Dt[e]=Math.sin(t)}let Ot=e=>e>>>24&255,kt=Math.SQRT2,At=new Float32Array(256),jt=new Float32Array(256),Mt=new Float32Array(256);for(let e=0;e<256;e++){let t=1-(2*e+1)/256,n=Math.sqrt(1-t*t),r=e*2.399963229728653;At[e]=Math.cos(r)*n,jt[e]=Math.sin(r)*n,Mt[e]=t}function Nt(e,t,n,r=0){let i=n<1?1:n|0,a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=s*s*s*(s*(s*6-15)+10),u=c*c*c*(c*(c*6-15)+10),d=(a%i+i)%i,f=(o%i+i)%i,p=(d+1)%i,m=(f+1)%i,h=J(d,f,r),g=J(p,f,r),_=J(d,m,r),v=J(p,m,r),y=h+(g-h)*l;return y+(_+(v-_)*l-y)*u}function Pt(e,t,n=1,r=0){let i=n<1?1:n|0,a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=s*s*s*(s*(s*6-15)+10),u=c*c*c*(c*(c*6-15)+10),d=(a%i+i)%i,f=(o%i+i)%i,p=(d+1)%i,m=(f+1)%i,h=Ot(Tt(d,f,r)),g=Ot(Tt(p,f,r)),_=Ot(Tt(d,m,r)),v=Ot(Tt(p,m,r)),y=Et[h]*s+Dt[h]*c,b=Et[g]*(s-1)+Dt[g]*c,x=Et[_]*s+Dt[_]*(c-1),S=Et[v]*(s-1)+Dt[v]*(c-1),C=y+(b-y)*l;return(C+(x+(S-x)*l-C)*u)*kt}function Ft(e,t,n={}){let r=n.octaves??5,i=n.lacunarity??2,a=n.gain??.5,o=n.seed??0,s=n.kind===`value`,c=0,l=1,u=0,d=n.frequency??4;for(let n=0;n<r;n++){let r=d<1?1:Math.round(d),f=s?Nt(e*r,t*r,r,o+n*101):Pt(e*r,t*r,r,o+n*101)*.5+.5;c+=l*f,u+=l,l*=a,d*=i}return c/u}function It(e,t,n=8,r=0){let i=n<2?2:n|0,a=e*i,o=t*i,s=Math.floor(a),c=Math.floor(o),l=1e9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=s+t,u=c+e,d=(n%i+i)%i,f=(u%i+i)%i,p=n+J(d,f,r),m=u+J(d,f,r+7919),h=p-a,g=m-o,_=h*h+g*g;_<l&&(l=_)}return Math.min(1,Math.sqrt(l)*1.35)}function Lt(e,t,n=8,r=0){let i=n<2?2:n|0,a=e*i,o=t*i,s=Math.floor(a),c=Math.floor(o),l=1e9,u=1e9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=s+t,d=c+e,f=(n%i+i)%i,p=(d%i+i)%i,m=n+J(f,p,r)-a,h=d+J(f,p,r+7919)-o,g=m*m+h*h;g<l?(u=l,l=g):g<u&&(u=g)}return Math.min(1,(Math.sqrt(u)-Math.sqrt(l))*1.6)}let Rt=new Map;function zt(e,t){let n=e*4096+t,r=Rt.get(n);if(r)return r;let i=new Int32Array(e),a=new Int32Array(e),o=new Float32Array(e),s=new Float32Array(e);for(let n=0;n<e;n++){let r=(n+.5)*t/e,c=Math.floor(r),l=r-c;i[n]=(c%t+t)%t,a[n]=(i[n]+1)%t,o[n]=l,s[n]=l*l*l*(l*(l*6-15)+10)}return r={i0:i,i1:a,t:o,u:s},Rt.set(n,r),r}function Bt(e,t,n,r,i,a){let o=new Float32Array(n*n),s=new Float32Array(n*n);for(let e=0;e<n;e++)for(let t=0;t<n;t++){let i=Ot(Tt(t,e,r));o[e*n+t]=Et[i],s[e*n+t]=Dt[i]}let c=zt(t,n),l=c.i0,u=c.i1,d=c.t,f=c.u,p=i*kt;for(let r=0;r<t;r++){let i=l[r]*n,c=u[r]*n,m=d[r],h=m-1,g=f[r],_=r*t;for(let n=0;n<t;n++){let t=i+l[n],r=i+u[n],v=c+l[n],y=c+u[n],b=d[n],x=b-1,S=o[t]*b+s[t]*m,C=o[r]*x+s[r]*m,w=o[v]*b+s[v]*h,T=o[y]*x+s[y]*h,E=f[n],D=S+(C-S)*E,O=D+(w+(T-w)*E-D)*g;a===1?O=.7071-(O<0?-O:O):a===2&&(O=O<0?-O:O),e[_++]+=p*O}}}function Vt(e,t,n,r,i,a){let o=new Float32Array(n*n);for(let e=0;e<n;e++)for(let t=0;t<n;t++)o[e*n+t]=J(t,e,r)*2-1;let s=zt(t,n),c=s.i0,l=s.i1,u=s.u;for(let r=0;r<t;r++){let s=c[r]*n,d=l[r]*n,f=u[r],p=r*t;for(let n=0;n<t;n++){let t=o[s+c[n]],r=o[s+l[n]],m=o[d+c[n]],h=o[d+l[n]],g=u[n],_=t+(r-t)*g,v=_+(m+(h-m)*g-_)*f;a===1?v=1-(v<0?-v:v):a===2&&(v=v<0?-v:v),e[p++]+=i*v}}}let Ht=new Map;function Ut(e,t){let n=e*4096+t,r=Ht.get(n);if(r)return r;let i=new Int32Array(e),a=new Int32Array(e),o=new Float32Array(e);for(let n=0;n<e;n++){let r=(n+.5)*t/e-.5,s=Math.floor(r),c=r-s;i[n]=(s%t+t)%t,a[n]=(i[n]+1)%t,o[n]=c*c*c*(c*(c*6-15)+10)}return r={i0:i,i1:a,w:o},Ht.set(n,r),r}function Wt(e,t,n,r){let i=Ut(t,r),a=i.i0,o=i.i1,s=i.w;for(let i=0;i<t;i++){let c=a[i]*r,l=o[i]*r,u=s[i],d=i*t;for(let r=0;r<t;r++){let t=n[c+a[r]],i=n[c+o[r]],f=n[l+a[r]],p=n[l+o[r]],m=s[r],h=t+(i-t)*m,g=f+(p-f)*m;e[d++]=h+(g-h)*u}}return e}let Gt=new Map;function Kt(e){let t=Gt.get(e);return t||(t=new Float32Array(e*e),Gt.set(e,t)),t}function Y(e,t,n={}){let r=n.octaves??5,i=n.lacunarity??2,a=(n.frequency??4)*i**+Math.max(0,r-1),o=64;for(;o<a*6&&o<t;)o*=2;if(o<t){let r=Kt(o);return qt(r,o,n),Wt(e,t,r,o),e}return qt(e,t,n)}function qt(e,t,n={}){let r=n.octaves??5,i=n.lacunarity??2,a=n.gain??.5,o=n.seed??0,s=n.kind===`value`,c=n.mode===`ridged`?1:n.mode===`billow`?2:0;e.fill(0);let l=1,u=0,d=n.frequency??4;for(let n=0;n<r;n++){let r=Math.max(2,Math.min(t,Math.round(d)));s?Vt(e,t,r,o+n*101,l,c):Bt(e,t,r,o+n*101,l,c),u+=l,l*=a,d*=i}return Zt(e,t,n.signed?-1:0,1)}function X(e,t,n,r){let i=Math.max(2,Math.min(e,t|0)),a=r.jitter??1,o=r.radiusVar??0,s=i+2,c=new Float32Array(s*s*3),l=new Float32Array(s*s);for(let e=-1;e<=i;e++){let t=e<0?-i:e>=i?i:0,r=(e%i+i)%i;for(let u=-1;u<=i;u++){let d=u<0?-i:u>=i?i:0,f=(u%i+i)%i,p=(e+1)*s+(u+1),m=p*3;c[m]=f+.5+(J(f,r,n)-.5)*a+d,c[m+1]=r+.5+(J(f,r,n+7919)-.5)*a+t;let h=1/(1+(J(f,r,n+15487)-.5)*2*o);c[m+2]=h*h,l[p]=J(f,r,n+26161)}}let u=r.f1,d=r.edge??null,f=r.id??null,p=i/e;for(let t=0;t<e;t++){let n=(t+.5)*p,r=n|0;for(let i=0;i<e;i++){let a=(i+.5)*p,o=a|0,m=1e30,h=1e30,g=0;for(let e=0;e<3;e++){let t=(r+e)*s+o;for(let e=0;e<3;e++){let r=t+e,i=r*3,o=c[i]-a,s=c[i+1]-n,l=(o*o+s*s)*c[i+2];l<m?(h=m,m=l,g=r):l<h&&(h=l)}}let _=t*e+i,v=Math.sqrt(m);u[_]=v,d&&(d[_]=Math.sqrt(h)-v),f&&(f[_]=l[g])}}}function Jt(e,t,n,r){let i=n*t-.5,a=r*t-.5,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s;o=(o%t+t)%t,s=(s%t+t)%t;let u=o+1===t?0:o+1,d=s+1===t?0:s+1,f=s*t,p=d*t,m=e[f+o],h=e[f+u],g=e[p+o],_=e[p+u],v=m+(h-m)*c;return v+(g+(_-g)*c-v)*l}function Yt(e,t,n,r,i,a,o,s=0,c=0){let l=1/n,u=16+Math.abs(r)+Math.abs(i)+Math.abs(a)+Math.abs(o);for(let d=0;d<n;d++){let f=(d+.5)*l,p=i*f+s+u,m=o*f+c+u,h=d*n;for(let i=0;i<n;i++){let o=(i+.5)*l,s=(r*o+p)*n-.5,c=(a*o+m)*n-.5,u=s|0,d=c|0,f=s-u,g=c-d;u%=n,d%=n;let _=u+1===n?0:u+1,v=d+1===n?0:d+1,y=d*n,b=v*n,x=t[y+u],S=t[y+_],C=t[b+u],w=t[b+_],T=x+(S-x)*f,E=C+(w-C)*f;e[h++]=T+(E-T)*g}}return e}function Xt(e,t,n,r,i,a){let o=1/n;for(let s=0;s<n;s++){let c=(s+.5)*o,l=s*n;for(let s=0;s<n;s++)e[l]=Jt(t,n,(s+.5)*o+(r[l]*2-1)*a,c+(i[l]*2-1)*a),l++}return e}function Zt(e,t,n=0,r=1){let i=t*t,a=1/0,o=-1/0;for(let t=0;t<i;t++){let n=e[t];n<a&&(a=n),n>o&&(o=n)}let s=o-a>1e-9?(r-n)/(o-a):0;for(let t=0;t<i;t++)e[t]=n+(e[t]-a)*s;return e}let Qt=4096,$t=new Int32Array(Qt);function en(e,t,n,r=[]){let i=t*t,a=n.length;r.length=a;let o=1/0,s=-1/0;for(let t=0;t<i;t++){let n=e[t];n<o&&(o=n),n>s&&(s=n)}if(!(s-o>1e-9))return r.fill(o),r;$t.fill(0);let c=Qt/(s-o),l=1/c;for(let t=0;t<i;t++){let n=(e[t]-o)*c|0;n>=Qt&&(n=Qt-1),$t[n]++}let u=0,d=0;for(let e=0;e<Qt&&d<a;e++){let t=$t[e],s=u+t;for(;d<a&&n[d]*i<=s;)r[d]=o+(e+(t>0?(n[d]*i-u)/t:0))*l,d++;u=s}for(;d<a;)r[d++]=s;return r}function tn(e,t,n,r=[]){let i=Array(n.length);for(let e=0;e<n.length;e++)i[e]=1-n[e];return en(e,t,i,r)}function nn(e,t,n,r=1){for(let i=0;i<r;i++){for(let r=0;r<n;r++){let i=r*n;for(let r=0;r<n;r++){let a=r===0?n-1:r-1,o=r+1===n?0:r+1;t[i+r]=e[i+a]*.25+e[i+r]*.5+e[i+o]*.25}}for(let r=0;r<n;r++){let i=(r===0?n-1:r-1)*n,a=(r+1===n?0:r+1)*n,o=r*n;for(let r=0;r<n;r++)e[o+r]=t[i+r]*.25+t[o+r]*.5+t[a+r]*.25}}return e}var rn=class{n;free=[];used=[];constructor(e){this.n=e}take(e=!1){let t=this.free.pop()??new Float32Array(this.n*this.n);return e&&t.fill(0),this.used.push(t),t}release(e=4){for(let e of this.used)this.free.push(e);this.used.length=0,this.free.length>e&&(this.free.length=e)}};let an=new Map;function on(e){let t=an.get(e);return t||(t=new rn(e),an.set(e,t)),t}function sn(e){let t=document.createElement(`canvas`);return t.width=t.height=e,{c:t,ctx:t.getContext(`2d`,{willReadFrequently:!0})}}function cn(t,{srgb:n=!1,anisotropy:a=8,repeat:o=1,mips:s=!0}={}){let{c,ctx:l}=sn(t.width);l.putImageData(t,0,0);let u=new Ue(c);return u.wrapS=u.wrapT=e,u.colorSpace=n?f:``,u.anisotropy=a,u.repeat.set(o,o),u.generateMipmaps=s,u.minFilter=s?i:r,u.magFilter=r,u.needsUpdate=!0,u}function ln(e,t,n=2,r={}){let i=new ImageData(t,t),a=i.data,o=r.heightScale&&r.tileMetres?n*r.heightScale*t/(32*r.tileMetres):n/32,s=r.invertG?-1:1,c=r.flake??0,l=r.flakeSeed??7,u=1-(r.flakeDensity??.28),d=c>0?dn(l,u):null;for(let n=0;n<t;n++){let r=(n-1+t)%t*t,i=n*t,u=(n+1)%t*t;for(let f=0;f<t;f++){let p=(f-1+t)%t,m=(f+1)%t,h=e[r+p],g=e[r+f],_=e[r+m],v=e[i+p],y=e[i+m],b=e[u+p],x=e[u+f],S=e[u+m],C=3*_+10*y+3*S-3*h-10*v-3*b,w=3*b+10*x+3*S-3*h-10*g-3*_,T=-C*o,E=w*o*s,D=1;if(d){let e=(Tt(f,n,l)>>>21&2047)<<1;T+=d[e]*c,E+=d[e+1]*c}let O=1/Math.sqrt(T*T+E*E+1);T*=O,E*=O,D*=O;let k=(i+f)*4;a[k]=(T*.5+.5)*255,a[k+1]=(E*.5+.5)*255,a[k+2]=(D*.5+.5)*255,a[k+3]=255}}return i}let un=new Map;function dn(e,t){let n=`${e}:${t}`,r=un.get(n);if(r)return r;r=new Float32Array(2048*2);for(let n=0;n<2048;n++){if(J(n,0,e)<=t)continue;let i=J(n,1,e)*W;r[n*2]=Math.cos(i),r[n*2+1]=Math.sin(i)}return un.set(n,r),r}function fn(e,t,n={}){let r=t*t,i=Math.min(n.levels??3,Math.log2(t)-1),a=n.strength??1,o=n.heightScale??1,s=n.tileMetres??1,c=n.out&&n.out.length===r?n.out:new Float32Array(r),l=[e],u=e,d=t;for(let e=0;e<i;e++){let e=d>>1;if(e<2)break;let t=new Float32Array(e*e);for(let n=0;n<e;n++){let r=n*2*d,i=(n*2+1)*d;for(let a=0;a<e;a++){let o=a*2,s=a*2+1,c=u[r+o],l=u[r+s],d=u[i+o],f=u[i+s],p=c>l?c:l,m=d>f?d:f;t[n*e+a]=p>m?p:m}}l.push(t),u=t,d=e}let f=s/t,p=l.length,m=new Float32Array(p),h=new Float32Array(p),g=0;for(let e=1;e<p;e++)m[e]=(1<<e)*.5*f*.6,h[e]=1/e,g+=h[e];let _=g>0?a/g:0;for(let n=0;n<t;n++){let r=n*t;for(let i=0;i<t;i++){let a=r+i,s=e[a],u=0;for(let e=1;e<p;e++){let r=t>>e,a=(l[e][(n>>e)*r+(i>>e)]-s)*o;a>0&&(u+=h[e]*(a/(a+m[e])))}c[a]=1-G(u*_)}}return nn(c,new Float32Array(r),t,1),c}new class{anisotropy;quality;cache=new Map;constructor(e=8,t=`high`){this.anisotropy=e,this.quality=t}sizeFor(e){let t={low:.25,medium:.5,high:1,ultra:1}[this.quality];return Math.max(64,Math.round(e*t))}memo(e,t){let n=this.cache.get(e);return n===void 0&&(n=t(),this.cache.set(e,n)),n}resSurface(e,t){return _t(Math.min(this.sizeFor(t),gn[e]??512))}prime(e,t){let n=this.resSurface(e,1024);t.albedo.width===n&&this.memo(`surf:${e}:${n}`,()=>hn(t,this.anisotropy))}surface(e,t=1024){let n=this.resSurface(e,t);return this.memo(`surf:${e}:${n}`,()=>hn(_n(e,n),this.anisotropy))}primeMask(e){this.memo(`mask:${e.name}:${e.img.width}`,()=>In(e,this.anisotropy))}mask(e,t=256){let n=_t(this.sizeFor(t));return this.memo(`mask:${e}:${n}`,()=>In(Fn(e,n),this.anisotropy))}primeAtlas({name:e,img:t,cells:n}){this.memo(`atlas:${e}:${t.width}`,()=>Xn({name:e,img:t,cells:n},this.anisotropy))}atlas(e,t=1024){let n=_t(this.sizeFor(t));return this.memo(`atlas:${e}:${n}`,()=>Xn(Yn(e,n),this.anisotropy))}blueNoise(e=128){let t=Math.min(64,_t(e));return this.memo(`bn:${t}`,()=>{let e=Zn(t),n=new ImageData(t,t),r=n.data,i=255/(t*t-1);for(let n=0,a=0;n<t*t;n++,a+=4){let t=Math.round(e[n]*i);r[a]=r[a+1]=r[a+2]=t,r[a+3]=255}let a=cn(n,{anisotropy:1,mips:!1});return a.minFilter=a.magFilter=1003,a})}dispose(){for(let e of this.cache.values())if(e?.isTexture)e.dispose();else if(e?.texture?.isTexture)e.texture.dispose();else if(e&&typeof e==`object`)for(let t of Object.values(e))t?.dispose?.();this.cache.clear(),an.clear(),Rt.clear()}};function pn(e,t,n){return{n:e,tile:t,h:n.take(!0),hMetres:.01,col:new Float32Array(e*e*3),rgh:n.take(!0),mtl:null,ao:1,aoAlbedo:.3,normalStrength:1,flake:0,aoLevels:5,wantHeight:!1}}function mn(e){let t=e.n,n=t*t,r=fn(e.h,t,{levels:e.aoLevels,strength:1,heightScale:e.hMetres,tileMetres:e.tile}),i=new ImageData(t,t),a=i.data,o=e.col;for(let t=0,i=0,s=0;t<n;t++,i+=4,s+=3){let n=1-e.aoAlbedo*(1-r[t]);a[i]=yt(o[s]*n),a[i+1]=yt(o[s+1]*n),a[i+2]=yt(o[s+2]*n),a[i+3]=255}let s=new ImageData(t,t),c=s.data,l=e.mtl;for(let t=0,i=0;t<n;t++,i+=4)c[i]=(1-e.ao*(1-r[t]))*255,c[i+1]=G(e.rgh[t])*255,c[i+2]=l?G(l[t])*255:0,c[i+3]=255;let u=null;if(e.wantHeight){let r=new ImageData(t,t),i=r.data;for(let t=0,r=0;t<n;t++,r+=4){let n=G(e.h[t])*255;i[r]=i[r+1]=i[r+2]=n,i[r+3]=255}u=r}return{albedo:i,normal:ln(e.h,t,e.normalStrength,{heightScale:e.hMetres,tileMetres:e.tile,flake:e.flake,flakeSeed:t+3}),orm:s,height:u,tileMetres:e.tile}}function hn({albedo:e,normal:t,orm:n,height:r,tileMetres:i},a){return{map:cn(e,{srgb:!0,anisotropy:a}),normalMap:cn(t,{anisotropy:a}),ormMap:cn(n,{anisotropy:a}),heightMap:r?cn(r,{anisotropy:a}):null,tileMetres:i}}let gn={asphalt:1024,asphaltWorn:512,grass:512,rock:512,cliff:512,concrete:512,dirt:512,gravel:512,sand:512,bark:256,metalPainted:256,rustMetal:256,kerb:256,roadLine:256,brick:256,woodPlank:256,tyre:256,carbonFibre:256};function _n(e,t=1024){let n=_t(Math.min(t,gn[e]??512)),r=on(n),i;switch(e){case`asphalt`:i=vn(n,!1,r);break;case`asphaltWorn`:i=vn(n,!0,r);break;case`concrete`:i=yn(n,r);break;case`dirt`:i=bn(n,r);break;case`gravel`:i=xn(n,r);break;case`sand`:i=Sn(n,r);break;case`grass`:i=Cn(n,r);break;case`rock`:i=wn(n,!1,r);break;case`cliff`:i=wn(n,!0,r);break;case`bark`:i=Tn(n,r);break;case`metalPainted`:i=En(n,r);break;case`rustMetal`:i=On(n,r);break;case`kerb`:i=kn(n,r);break;case`roadLine`:i=An(n,r);break;case`brick`:i=jn(n,r);break;case`woodPlank`:i=Mn(n,r);break;case`carbonFibre`:i=Nn(n,r);break;case`tyre`:i=Pn(n,r);break}let a=mn(i);return r.release(),a}function Z(e,t){let n=e/3.5|0;return Math.max(4,Math.min(t,n))}function vn(e,t,n){let r=pn(e,4,n),i=e*e,a=t?3100:100,o=n.take(),s=n.take();X(e,Z(e,64),a+11,{jitter:1,radiusVar:.45,f1:o,id:s});let c=n.take(),l=n.take();X(e,Z(e,152),a+23,{jitter:1,radiusVar:.4,f1:c,id:l});let u=Y(n.take(),e,{octaves:2,frequency:Z(e,240),seed:a+29,kind:`value`}),d=Y(n.take(),e,{octaves:4,frequency:3,seed:a+31}),f=Y(n.take(),e,{octaves:3,frequency:7,seed:a+37}),p=Y(n.take(),e,{octaves:3,frequency:4,seed:a+41}),m=Y(n.take(),e,{octaves:3,frequency:4,seed:a+43}),h=Y(n.take(),e,{octaves:4,frequency:9,seed:a+47,mode:`ridged`}),g=Zt(Xt(n.take(),h,e,p,m,.07),e),_=n.take(),v=n.take();X(e,Z(e,26),a+53,{jitter:.9,f1:_,edge:v});let y=Y(n.take(),e,{octaves:3,frequency:6,seed:a+59}),b=Yt(n.take(),y,e,8,0,0,1),x=Y(n.take(),e,{octaves:4,frequency:5,seed:a+61,mode:`billow`}),S=r.col,C=r.h,w=r.rgh,T=t?.052:.026;for(let e=0,n=0;e<i;e++,n+=3){let r=d[e],i=f[e],a=G((.4-o[e])*7),p=G((.42-c[e])*7),m=q(.55,.78,r*.7+i*.3),h=Math.max(a,p*.72)*(1-m*.88),_=q(.72,.94,g[e])*q(.42,.7,i),y=(1-q(0,.055,v[e]))*q(.55,.85,r)*(t?.85:.45),E=G(Math.max(_,y*.8)),D=q(.5,.95,b[e])*(t?1:.35),O=q(.62,.9,x[e])*(t?1:.3),k=T*(.8+r*.55)*(1-m*.22),A=a>p*.72?s[e]:l[e],j=A*97.13-Math.floor(A*97.13),M,N,P;if(A<.22)M=.03,N=.03,P=.033;else if(A>.86)M=.2,N=.185,P=.155;else{let e=.085+j*.085;M=e*1.03,N=e,P=e*.97}let F=1+D*.35*h,ee=K(k,M*F,h),I=K(k,N*F,h),L=K(k*1.02,P*F,h),R=.9+u[e]*.2;ee*=R,I*=R,L*=R;let z=1-O*.42;ee*=z,I*=z*.985,L*=z*.96;let te=1-E*.62;S[n]=ee*te,S[n+1]=I*te,S[n+2]=L*te,C[e]=.28+r*.1*(1-m*.6)+h*.52+u[e]*.07*(1-m)-E*.34-m*.05;let B=.9-h*.05+(1-u[e])*.04;B=K(B,.52,m),B=K(B,.6,D*(.4+h*.6)),B=K(B,.3,O*.85),B=K(B,.95,E),w[e]=B}return r.hMetres=.006,r.normalStrength=1.15,r.aoAlbedo=.28,r.ao=.85,r}function yn(e,t){let n=pn(e,3,t);e*e;let r=t.take(),i=t.take();X(e,Z(e,110),211,{jitter:1,radiusVar:.35,f1:r,id:i});let a=t.take();X(e,Z(e,30),223,{jitter:1,radiusVar:.3,f1:a});let o=Y(t.take(),e,{octaves:3,frequency:Z(e,160),seed:227,kind:`value`}),s=Y(t.take(),e,{octaves:4,frequency:3,seed:229}),c=Y(t.take(),e,{octaves:3,frequency:11,seed:233}),l=Y(t.take(),e,{octaves:4,frequency:5,seed:239}),u=Yt(t.take(),l,e,12,0,0,1),d=Y(t.take(),e,{octaves:3,frequency:4,seed:241}),f=n.col,p=n.h,m=n.rgh,h=1/e;for(let t=0;t<e;t++){let n=(t+.5)*h*2,l=Math.abs(n-Math.floor(n)-0),g=Math.min(l,1-l)*.5,_=q(.01,0,g),v=q(.026,.01,g)*(1-_),y=n-Math.floor(n),b=q(.34,0,y)*.9+q(1,.62,y)*.1;for(let n=0;n<e;n++){let l=t*e+n,h=l*3,g=o[l],y=s[l],x=c[l],S=i[l]>.55?G((.3-r[l])*9):0,C=G((.46-a[l])*3.2)*.5,w=.285*(.86+y*.28)*(.94+g*.12),T=q(.58,.86,y*.6+x*.4),E=w*(1+C*.1)*(1-T*.24),D=w*(1+C*.09)*(1-T*.22)*.985,O=w*(1+C*.07)*(1-T*.16)*.96,k=G(q(.55,.92,u[l])*b*q(.4,.75,d[l])*1.6);E=K(E,.185,k*.85),D=K(D,.062,k*.85),O=K(O,.026,k*.85);let A=1-_*.42;f[h]=E*A,f[h+1]=D*A,f[h+2]=O*A,p[l]=.5+y*.1+C*.1+(g-.5)*.1-S*.55-_*.3+v*.12,m[l]=G(.8+(g-.5)*.1+S*.14-T*.1+k*.06-C*.04)}}return n.hMetres=.01,n.normalStrength=1,n.aoAlbedo=.35,n.ao=1,n}function bn(e,t){let n=pn(e,3,t),r=e*e,i=t.take(),a=t.take();X(e,Z(e,22),307,{jitter:1,radiusVar:.45,f1:i,id:a});let o=t.take(),s=t.take();X(e,Z(e,60),311,{jitter:1,radiusVar:.45,f1:o,id:s});let c=t.take(),l=t.take();X(e,Z(e,14),313,{jitter:.85,f1:c,edge:l});let u=Y(t.take(),e,{octaves:4,frequency:Z(e,90),seed:317,kind:`value`}),d=Y(t.take(),e,{octaves:4,frequency:3,seed:331}),f=Y(t.take(),e,{octaves:3,frequency:3,seed:337}),p=Yt(t.take(),f,e,10,0,0,1),m=Y(t.take(),e,{octaves:3,frequency:9,seed:347}),h=Yt(t.take(),m,e,14,0,0,2),g=n.col,_=n.h,v=n.rgh;for(let e=0,t=0;e<r;e++,t+=3){let n=d[e],r=u[e],a=G((.46-i[e])*3.4),c=s[e]>.62?G((.34-o[e])*7):0,f=(1-q(0,.05,l[e]))*q(.42,.72,n),m=q(.35,.9,p[e]),y=h[e],b=q(.35,.75,n),x=K(.088,.15,b)*(.85+r*.3),S=K(.06,.112,b)*(.85+r*.3),C=K(.038,.078,b)*(.85+r*.3),w=1-m*.3;if(x*=w,S*=w*1.01,C*=w*1.03,c>0){let t=.09+(s[e]*53.7-Math.floor(s[e]*53.7))*.11;x=K(x,t*1.04,c),S=K(S,t,c),C=K(C,t*.98,c)}let T=1-f*.45;g[t]=x*T,g[t+1]=S*T,g[t+2]=C*T,_[e]=.42+n*.16+a*.2+c*.3+(r-.5)*.12-f*.42-m*.16+(y-.5)*.06*m,v[e]=G(.93-c*.14+(r-.5)*.06-m*.05+f*.04)}return n.hMetres=.018,n.normalStrength=1,n.aoAlbedo=.4,n.wantHeight=!0,n}function xn(e,t){let n=pn(e,2,t),r=e*e,i=t.take(),a=t.take();X(e,Z(e,40),401,{jitter:1,radiusVar:.48,f1:i,id:a});let o=t.take(),s=t.take();X(e,Z(e,84),409,{jitter:1,radiusVar:.45,f1:o,id:s});let c=t.take(),l=t.take();X(e,Z(e,170),419,{jitter:1,radiusVar:.4,f1:c,id:l});let u=Y(t.take(),e,{octaves:3,frequency:Z(e,200),seed:421,kind:`value`}),d=Y(t.take(),e,{octaves:4,frequency:6,seed:431}),f=n.col,p=n.h,m=n.rgh;for(let e=0,t=0;e<r;e++,t+=3){let n=.44-i[e],r=.44-o[e],h=.46-c[e],g=n>0?Math.sqrt(n*2.27)*1:0,_=r>0?Math.sqrt(r*2.27)*.62:0,v=h>0?Math.sqrt(h*2.17)*.34:0,y=g,b=a[e];_>y&&(y=_,b=s[e]),v>y&&(y=v,b=l[e]),y=G(y);let x=b*31.7-Math.floor(b*31.7),S,C,w;if(b<.18)S=.048,C=.046,w=.045;else if(b<.46){let e=.1+x*.07;S=e*1.06,C=e,w=e*.93}else if(b<.78){let e=.135+x*.075;S=e*1.16,C=e*1,w=e*.8}else{let e=.2+x*.09;S=e,C=e*.99,w=e*.96}let T=.86+u[e]*.28;S*=T,C*=T,w*=T;let E=q(.45,.85,d[e])*(1-y)*.55;S=K(S,.16,E),C=K(C,.135,E),w=K(w,.1,E),f[t]=S,f[t+1]=C,f[t+2]=w,p[e]=y*.92+u[e]*.06,m[e]=G(.86-y*.1+(1-y)*.08+(u[e]-.5)*.06)}return n.hMetres=.035,n.normalStrength=1,n.aoAlbedo=.5,n.ao=1,n.wantHeight=!0,n}function Sn(e,t){let n=pn(e,4,t);e*e;let r=Y(t.take(),e,{octaves:4,frequency:3,seed:503,signed:!0}),i=Y(t.take(),e,{octaves:3,frequency:6,seed:509,signed:!0}),a=Y(t.take(),e,{octaves:3,frequency:Z(e,220),seed:521,kind:`value`}),o=Y(t.take(),e,{octaves:4,frequency:3,seed:523}),s=t.take(),c=t.take();X(e,Z(e,90),541,{jitter:1,radiusVar:.4,f1:s,id:c});let l=n.col,u=n.h,d=n.rgh,f=1/e;for(let t=0;t<e;t++){let n=(t+.5)*f;for(let p=0;p<e;p++){let m=t*e+p,h=m*3,g=(p+.5)*f,_=W*(3*g+11*n)+r[m]*2.6,v=W*(7*g-2*n)+i[m]*1.9,y=Math.sin(_),b=Math.sin(v),x=.68*(y>0?y**.65:-((-y)**1.4))+.32*(b>0?b**.7:-((-b)**1.3)),S=G(x*.5+.5),C=c[m]>.8?G((.26-s[m])*8):0,w=o[m],T=.3*(.88+w*.26)*(.94+a[m]*.13),E=.9+S*.2,D=T*1.16*E,O=T*.99*E,k=T*.68*E;C>0&&(D=K(D,.26,C),O=K(O,.25,C),k=K(k,.23,C)),l[h]=D,l[h+1]=O,l[h+2]=k,u[m]=.45+x*.22+(a[m]-.5)*.05+C*.1+(w-.5)*.12,d[m]=G(.9-S*.05+(a[m]-.5)*.05-C*.1)}}return n.hMetres=.022,n.normalStrength=.9,n.aoAlbedo=.22,n.ao=.7,n}function Cn(e,t){let n=pn(e,3,t),r=e*e,i=Y(t.take(),e,{octaves:4,frequency:3,seed:601}),a=Y(t.take(),e,{octaves:3,frequency:5,seed:607}),o=Y(t.take(),e,{octaves:4,frequency:7,seed:613}),s=Y(t.take(),e,{octaves:3,frequency:11,seed:617}),c=t.take(),l=t.take();X(e,Z(e,26),619,{jitter:1,radiusVar:.45,f1:c,id:l});let u=t.take(),d=t.take();X(e,Z(e,68),631,{jitter:1,radiusVar:.35,f1:u,id:d});let f=Y(t.take(),e,{octaves:3,frequency:7,seed:641}),p=Yt(t.take(),f,e,3,1,-8,24),m=Yt(t.take(),f,e,1,-3,24,8,.37,.11),h=Yt(t.take(),f,e,1,1,-9,9,.71,.53),g=n.col,_=n.h,v=n.rgh;for(let e=0,t=0;e<r;e++,t+=3){let n=G(i[e]*.68+a[e]*.32),r=l[e],f=G((.5-c[e])*3),y=G((.42-u[e])*4),b=.55+r*.9,x=.55+(1-r)*.9,S=.6+Math.abs(r-.5)*1.4,C=p[e]*b,w=m[e]*x;w>C&&(C=w);let T=h[e]*S;T>C&&(C=T),C=G((C-.42)*1.9);let E=G(q(.6,.8,o[e])*(1-f*.7)*1.3),D=G((.3+C*.9)*(.5+f*.75)*(1-E)),O=K(.158,.042,n),k=K(.132,.088,n),A=K(.055,.03,n),j=.78+C*.55+(s[e]-.5)*.28;O*=j,k*=j,A*=j,O=K(.07,O,D),k=K(.048,k,D),A=K(.03,A,D);let M=d[e]>.72?y*q(.35,.7,a[e]):0;M>0&&(O=K(O,.052,M*.85),k=K(k,.125,M*.85),A=K(A,.048,M*.85));let N=d[e]*613.7-Math.floor(d[e]*613.7);if(N>.9955&&y>.55){let e=N>.9985,t=y;O=K(O,e?.62:.52,t),k=K(k,e?.6:.42,t),A=K(A,e?.5:.04,t)}g[t]=O,g[t+1]=k,g[t+2]=A,_[e]=.3+f*.24+C*.34*(.4+f*.6)+y*.1-E*.22,v[e]=G(K(.955,.9,n*D)-C*.02+E*.02)}return n.hMetres=.02,n.normalStrength=.75,n.aoAlbedo=.4,n.ao=1,n.aoLevels=4,n}function wn(e,t,n){let r=pn(e,t?10:6,n),i=t?1700:700,a=Y(n.take(),e,{octaves:4,frequency:3,seed:i+1,signed:!0}),o=Y(n.take(),e,{octaves:3,frequency:7,seed:i+3,signed:!0}),s=Y(n.take(),e,{octaves:5,frequency:5,seed:i+7,mode:`ridged`}),c=Y(n.take(),e,{octaves:4,frequency:Z(e,70),seed:i+11}),l=Y(n.take(),e,{octaves:2,frequency:Z(e,190),seed:i+13,kind:`value`}),u=n.take(),d=n.take(),f=n.take();X(e,Z(e,t?7:9),i+17,{jitter:.95,radiusVar:.3,f1:u,edge:d,id:f});let p=n.take(),m=n.take();X(e,Z(e,t?17:22),i+19,{jitter:1,f1:p,edge:m});let h=Y(n.take(),e,{octaves:4,frequency:6,seed:i+23,mode:`billow`}),g=Y(n.take(),e,{octaves:3,frequency:Z(e,60),seed:i+29}),_=r.col,v=r.h,y=r.rgh,b=1/e,x=t?.56:.17;for(let n=0;n<e;n++){let r=(n+.5)*b;for(let u=0;u<e;u++){let p=n*e+u,S=p*3,C=(u+.5)*b,w=(3*C+9*r+a[p]*.38+o[p]*.17)*2,T=Math.floor(w),E=w-T,D=J((T%6+6)%6,0,i+31),O=J((T%6+6)%6,1,i+31),k=(1-q(0,.055,Math.min(E,1-E)))*x,A=D,j=(A-.5)*.5+Math.cos(E*W)*.06*(.4+A),M=C+a[p]*.049+(c[p]-.5)*.021,N=r+o[p]*.035+(l[p]-.5)*.015,P=Jt(f,e,M,N),F=Jt(d,e,M,N),ee=Jt(m,e,M,N),I=(1-q(.006,.107,F))*(.68+.32*s[p]),L=(1-q(.003,.084,ee))*(.15+.55*s[p]),R=G(Math.max(I,L)),z=(P-.5)*.28,te=s[p]*.55+c[p]*.35+l[p]*.1,B=.36+j*.31*x+te*.46-k*.24-R*.31+z*(t?1:.83);v[p]=B;let ne=K(P,D,x*.48),re=K(.067,.141,ne)*(.44+te*.83+l[p]*.23),ie=q(.49,.84,K(g[p],O,x*.52)),ae=re*(1.045+ie*.35),oe=re*(1-ie*.065),se=re*(.941-ie*.26),ce=1-k*.19-R*.57;ae*=ce,oe*=ce,se*=ce;let le=G((.62-B)*2.2+R*.5),ue=G(q(.52,.8,h[p])*le*1.4)*(t?.7:1);if(ue>0){let e=q(.45,.85,g[p]),t=K(.055,.135,e),n=K(.082,.15,e),r=K(.03,.105,e);ae=K(ae,t,ue),oe=K(oe,n,ue),se=K(se,r,ue)}_[S]=ae,_[S+1]=oe,_[S+2]=se,y[p]=G(.82+(te-.5)*.14+k*.08+R*.06-ue*.05-(D>.8?.1:0))}}return r.hMetres=t?.55:.22,r.normalStrength=1,r.aoAlbedo=.42,r.ao=1,r.wantHeight=!0,r}function Tn(e,t){let n=pn(e,1.2,t),r=new Float32Array(3),i=new Float32Array(3),a=new Float32Array(3);for(let e=0;e<3;e++)r[e]=J(e,0,811),i[e]=J(e,1,811),a[e]=.075+J(e,2,811)*.075;let o=Zt(Y(t.take(),e,{octaves:4,frequency:9,seed:821,mode:`ridged`}),e),s=Zt(Y(t.take(),e,{octaves:3,frequency:22,seed:823,mode:`ridged`}),e),c=Y(t.take(),e,{octaves:3,frequency:Z(e,120),seed:827,kind:`value`}),l=Y(t.take(),e,{octaves:4,frequency:5,seed:829,mode:`billow`}),u=Y(t.take(),e,{octaves:3,frequency:Z(e,90),seed:839}),d=Y(t.take(),e,{octaves:4,frequency:4,seed:853}),f=n.col,p=n.h,m=n.rgh,h=1/e;for(let t=0;t<e;t++){let n=(t+.5)*h;for(let g=0;g<e;g++){let _=t*e+g,v=_*3,y=(g+.5)*h,b=0,x=0,S=0,C=0;for(let e=0;e<3;e++){let t=y-r[e],o=n-i[e];t>.5?--t:t<-.5&&(t+=1),o>.5?--o:o<-.5&&(o+=1);let s=Math.sqrt(t*t+o*o),c=q(a[e]*3.4,a[e]*.55,s);if(c>0){let n=1/(s+1e-4);x+=t*n*c*a[e]*1.25,S+=o*n*c*a[e]*1.25,c>b&&(b=c,C=s/a[e])}}let w=Jt(o,e,(y+x)*10,(n+S)*1.1),T=Jt(s,e,(y+x)*14,(n+S)*1.6),E=G(w*.72+T*.28);E**=1.7;let D=1-E,O=b>0?(.5+.5*Math.cos(C*34))*b:0,k=q(.55,0,C)*b,A=c[_];p[_]=.3+E*.62+(A-.5)*.1+O*.1-k*.22;let j=d[_],M=K(.052,.098,j)*(.85+A*.3),N=M*1.12,P=M*.94,F=M*.74,ee=1-D*.62;N*=ee,P*=ee,F*=ee,k>0&&(N=K(N,.055,k),P=K(P,.032,k),F=K(F,.018,k));let I=G(q(.5,.78,l[_])*(.25+D*1.5)*1.2);if(I>0){let e=q(.4,.8,u[_]);N=K(N,K(.028,.055,e),I),P=K(P,K(.062,.105,e),I),F=K(F,K(.02,.038,e),I)}f[v]=N,f[v+1]=P,f[v+2]=F,m[_]=G(.88+D*.06+(A-.5)*.08-I*.02-k*.12)}}return n.hMetres=.03,n.normalStrength=1.05,n.aoAlbedo=.45,n.ao=1,n.wantHeight=!0,n}function En(e,t){let n=pn(e,.6,t);e*e;let r=Y(t.take(),e,{octaves:2,frequency:Z(e,52),seed:901}),i=Y(t.take(),e,{octaves:2,frequency:Z(e,110),seed:907}),a=Y(t.take(),e,{octaves:4,frequency:6,seed:911}),o=t.take(),s=t.take();X(e,Z(e,46),919,{jitter:1,radiusVar:.4,f1:o,id:s});let c=n.col,l=n.h,u=n.rgh,d=t.take(!0);n.mtl=d;let f=1/e,p=new Float32Array(5),m=new Float32Array(5),h=new Float32Array(5);for(let e=0;e<5;e++)p[e]=J(e,3,923),m[e]=J(e,4,923),h[e]=.06+J(e,5,923)*.16;for(let t=0;t<e;t++){let n=(t+.5)*f;for(let g=0;g<e;g++){let _=t*e+g,v=_*3,y=(g+.5)*f,b=(r[_]-.5)*.7+(i[_]-.5)*.3,x=0;for(let e=0;e<5;e++){let t=y-p[e],r=n-m[e];t>.5?--t:t<-.5&&(t+=1),r>.5?--r:r<-.5&&(r+=1);let i=Math.sqrt(t*t+r*r),a=q(.006,0,Math.abs(i-h[e]));a>0&&(x=Math.max(x,a*q(.35,.75,.5+.5*Math.sin(Math.atan2(r,t)*3+e))))}let S=s[_]>.955?G((.14-o[_])*16):0,C=s[_]>.955?G((.19-o[_])*12)-S:0,w=.86*(.985+a[_]*.03),T=w,E=w,D=w;if(S>0){let e=G((S-.55)*2.2);T=K(T,K(.16,.34,e),S),E=K(E,K(.16,.345,e),S),D=K(D,K(.165,.355,e),S)}c[v]=T,c[v+1]=E,c[v+2]=D,l[_]=.5+b*.5-S*.45+C*.08;let O=.075+(a[_]-.5)*.02+Math.abs(b)*.01;O=K(O,.26,x*.7),O=K(O,.55,S),u[_]=O,d[_]=S>0?G((S-.5)*2)*.9:0}}return n.hMetres=22e-5,n.normalStrength=1,n.flake=.055,n.aoAlbedo=.06,n.ao=.25,n.aoLevels=3,n}let Dn=[.735,.435,.42,.165,.1,.08,.035,.005];function On(e,t){let n=pn(e,1.5,t),r=e*e,i=Y(t.take(),e,{octaves:3,frequency:4,seed:1009}),a=Y(t.take(),e,{octaves:3,frequency:4,seed:1013}),o=Y(t.take(),e,{octaves:4,frequency:4,seed:1019}),s=Xt(t.take(),o,e,i,a,.14),c=Y(t.take(),e,{octaves:4,frequency:16,seed:1021}),l=Y(t.take(),e,{octaves:3,frequency:Z(e,110),seed:1031,kind:`value`}),u=t.take(),d=t.take();X(e,Z(e,70),1033,{jitter:1,radiusVar:.45,f1:u,id:d});let f=Y(t.take(),e,{octaves:3,frequency:8,seed:1039}),p=Yt(t.take(),f,e,1,0,0,20),m=n.col,h=n.h,g=n.rgh,_=t.take(!0);n.mtl=_;let v=t.take();for(let e=0;e<r;e++)v[e]=G(s[e]*.72+c[e]*.28);let[y,b,x,S,C,w,T,E]=tn(v,e,Dn);for(let e=0,t=0;e<r;e++,t+=3){let n=v[e],r=q(y,b,n),i=q(x,C,n),a=q(C,E,n),o=G(q(S,C,n)-q(w,T,n))*q(.4,.7,c[e]),s=d[e]>.5?G((.28-u[e])*8)*(.25+i*.9):0,f=l[e],D=.3,O=.305,k=.315,A=.9+p[e]*.2;D*=A,O*=A,k*=A,D=K(D,.215,r*.85),O=K(O,.098,r*.85),k=K(k,.04,r*.85),D=K(D,.115*(.8+f*.45),i),O=K(O,.042*(.8+f*.45),i),k=K(k,.022*(.8+f*.45),i),D=K(D,.26*(.85+f*.35),a),O=K(O,.125*(.85+f*.35),a),k=K(k,.052*(.85+f*.35),a),D=K(D,.34,o*.6),O=K(O,.17,o*.6),k=K(k,.07,o*.6);let j=1-s*.55;m[t]=D*j,m[t+1]=O*j,m[t+2]=k*j,h[e]=.42+r*.06+i*.2+a*.22+o*.26+(f-.5)*.1*(i+a)-s*.5,g[e]=G(K(.38+(1-p[e])*.1,.94,Math.max(i,a)*.9+r*.35)+s*.05-o*.04),_[e]=G(1-Math.max(i*.95,a)-r*.35)}return n.hMetres=.004,n.normalStrength=1.1,n.aoAlbedo=.4,n.ao=1,n}function kn(e,t){let n=pn(e,1,t),r=Y(t.take(),e,{octaves:3,frequency:Z(e,140),seed:1103,kind:`value`}),i=t.take(),a=t.take();X(e,Z(e,46),1109,{jitter:1,radiusVar:.4,f1:i,id:a});let o=t.take(),s=t.take();X(e,Z(e,120),1117,{jitter:1,radiusVar:.3,f1:o,id:s});let c=Y(t.take(),e,{octaves:4,frequency:14,seed:1123}),l=Y(t.take(),e,{octaves:4,frequency:7,seed:1129}),u=Y(t.take(),e,{octaves:3,frequency:6,seed:1151}),d=Yt(t.take(),u,e,1,0,0,16),f=n.col,p=n.h,m=n.rgh,h=1/e;for(let t=0;t<e;t++){let n=(t+.5)*h,a=q(.1,0,n),u=q(.22,0,n);for(let n=0;n<e;n++){let g=t*e+n,_=g*3,v=(n+.5)*h*2+(c[g]-.5)*.02,y=Math.floor(v),b=v-y,x=+((y&1)==1),S=q(0,.01,Math.min(b,1-b)),C=G((1-u*.85)*(1-q(.62,.86,c[g]))*(1-q(.55,.9,l[g])*.55)*(.35+S*.65)),w=r[g],T=G((.34-i[g])*5)*.6,E=s[g]>.55?G((.26-o[g])*9):0,D=.3*(.86+w*.26)*(1+T*.1),O=D,k=D*.985,A=D*.95;x===1?(O=K(O,.235,C),k=K(k,.0165,C),A=K(A,.014,C)):(O=K(O,.72,C),k=K(k,.7,C),A=K(A,.665,C));let j=G(q(.55,.9,d[g])*u*1.5);O=K(O,.02,j*.8),k=K(k,.019,j*.8),A=K(A,.02,j*.8);let M=1-E*.4;f[_]=O*M,f[_+1]=k*M,f[_+2]=A*M,p[g]=.62-a*.3+(w-.5)*.08+T*.08-E*.4+C*.05,m[g]=G(K(.84+(w-.5)*.1+E*.1,.46,C)-a*.1-j*.12)}}return n.hMetres=.012,n.normalStrength=1,n.aoAlbedo=.3,n.ao=.9,n}function An(e,t){let n=pn(e,1,t),r=t.take(),i=t.take();X(e,Z(e,150),1201,{jitter:1,radiusVar:.35,f1:r,id:i});let a=Y(t.take(),e,{octaves:3,frequency:Z(e,130),seed:1213,kind:`value`}),o=Y(t.take(),e,{octaves:4,frequency:20,seed:1217}),s=Y(t.take(),e,{octaves:4,frequency:9,seed:1223}),c=Y(t.take(),e,{octaves:4,frequency:5,seed:1229}),l=t.take(),u=t.take();X(e,Z(e,120),1231,{jitter:1,radiusVar:.4,f1:l,id:u});let d=n.col,f=n.h,p=n.rgh,m=1/e;for(let t=0;t<e;t++){let n=(t+.5)*m,h=Math.min(n,1-n);for(let m=0;m<e;m++){let g=t*e+m,_=g*3,v=(o[g]-.5)*.035,y=q(0,.055,h+v),b=q(.3,0,Math.abs(n-.5))*q(.35,.75,s[g]),x=q(.7,.9,o[g])*(1-y*.5),S=G(y*(1-b*.75)*(1-x)),C=u[g]>.45?G((.3-l[g])*7):0,w=K(.028,.115,C)*(.85+a[g]*.3),T=i[g]>.42?G((.3-r[g])*8):0,E=q(.4,.85,c[g]),D=.66*(1-E*.28)*(.96+a[g]*.08)*(1+T*.08),O=D,k=D*.995,A=D*.965;d[_]=K(w,O,S),d[_+1]=K(w*.98,k,S),d[_+2]=K(w*1,A,S),f[g]=.2+S*.62+T*S*.2+(a[g]-.5)*.06+C*(1-S)*.14;let j=K(.9,.55,S);j=K(j,.14,T*S*.9),j=G(j+E*.1*S+b*.08),p[g]=j}}return n.hMetres=.0035,n.normalStrength=1,n.aoAlbedo=.2,n.ao=.7,n}function jn(e,t){let n=pn(e,1.5,t);Y(t.take(),e,{octaves:3,frequency:Z(e,150),seed:1301,kind:`value`});let r=Y(t.take(),e,{octaves:4,frequency:Z(e,90),seed:1303}),i=Y(t.take(),e,{octaves:4,frequency:26,seed:1307}),a=Y(t.take(),e,{octaves:4,frequency:34,seed:1309}),o=Y(t.take(),e,{octaves:4,frequency:5,seed:1319}),s=Y(t.take(),e,{octaves:3,frequency:6,seed:1321}),c=Yt(t.take(),s,e,10,0,0,1),l=t.take(),u=t.take();X(e,Z(e,130),1327,{jitter:1,radiusVar:.3,f1:l,id:u});let d=n.col,f=n.h,p=n.rgh,m=1/e;for(let t=0;t<e;t++){let n=(t+.5)*m*18,s=Math.floor(n),h=n-s,g=(s&1)*.5;for(let n=0;n<e;n++){let _=t*e+n,v=_*3,y=(n+.5)*m*6-g,b=Math.floor(y),x=y-b,S=Math.min(x,1-x),C=Math.min(h,1-h),w=(a[_]-.5)*.05,T=q(.048*.5+w,.059000000000000004,S),E=q(.14400000000000002*.5+w,.12200000000000001,C),D=Math.min(T,E),O=G(1-S/.08399999999999999)*G(1-C/.15200000000000002),k=G(O*q(.55,.8,a[_])*2.2),A=J((b%6+6)%6,(s%18+18)%18,1331),j=A*71.3-Math.floor(A*71.3),M,N,P;if(A<.12)M=.052,N=.03,P=.03;else if(A>.9)M=.175,N=.135,P=.105;else{let e=.085+j*.065;M=e*1.55,N=e*.66,P=e*.5}let F=.86+i[_]*.3;M*=F,N*=F,P*=F;let ee=.235*(.82+r[_]*.34),I=K(ee,M,D),L=K(ee*.99,N,D),R=K(ee*.96,P,D);k>0&&(I=K(I,M*1.5,k),L=K(L,N*1.45,k),R=K(R,P*1.4,k));let z=q(.66,.9,o[_])*(1-D*.55);I=K(I,.34,z*.55),L=K(L,.335,z*.55),R=K(R,.325,z*.55);let te=q(.58,.92,c[_])*.35;I*=1-te,L*=1-te*.97,R*=1-te*.94;let B=u[_]>.6?G((.24-l[_])*10)*D:0,ne=1-B*.45;d[v]=I*ne,d[v+1]=L*ne,d[v+2]=R*ne,f[_]=.3+D*.55+(i[_]-.5)*.1*D+(r[_]-.5)*.1*(1-D)-k*.45-B*.35,p[_]=G(K(.9+(r[_]-.5)*.08,.8+(i[_]-.5)*.12,D)+B*.05+z*.05-(A<.12?.16:0)*D)}}return n.hMetres=.014,n.normalStrength=1,n.aoAlbedo=.4,n.ao=1,n.wantHeight=!0,n}function Mn(e,t){let n=pn(e,2,t),r=Y(t.take(),e,{octaves:3,frequency:4,seed:1401,signed:!0}),i=Y(t.take(),e,{octaves:3,frequency:12,seed:1409,signed:!0}),a=Y(t.take(),e,{octaves:4,frequency:10,seed:1423,mode:`ridged`}),o=Yt(t.take(),a,e,1,0,0,14),s=Y(t.take(),e,{octaves:3,frequency:Z(e,140),seed:1427,kind:`value`}),c=Y(t.take(),e,{octaves:4,frequency:6,seed:1429}),l=Zt(Y(t.take(),e,{octaves:3,frequency:30,seed:1433,mode:`ridged`}),e),u=new Float32Array(4),d=new Float32Array(4),f=new Float32Array(4);for(let e=0;e<4;e++)u[e]=J(e,0,1439),d[e]=(Math.floor(J(e,1,1439)*6)+.25+J(e,2,1439)*.5)/6,f[e]=.018+J(e,3,1439)*.022;let p=n.col,m=n.h,h=n.rgh,g=1/e;for(let t=0;t<e;t++){let n=(t+.5)*g,a=n*6,_=Math.floor(a),v=a-_,y=J((_%6+6)%6,0,1447),b=y*53.1-Math.floor(y*53.1),x=Math.min(v,1-v),S=q(.018000000000000002*.5,.054,x),C=Math.cos((v-.5)*Math.PI)*.12;for(let a=0;a<e;a++){let _=t*e+a,x=_*3,w=(a+.5)*g,T=0,E=0,D=0;for(let e=0;e<4;e++){let t=w-u[e],r=n-d[e];t>.5?--t:t<-.5&&(t+=1),r>.5?--r:r<-.5&&(r+=1);let i=Math.sqrt(t*t+r*r*4),a=q(f[e]*4.5,f[e]*.8,i);a>0&&(E+=a*.06*Math.sign(r||1),a>T&&(T=a,D=i/f[e]))}let O=(v+y*3.7+E)*26+r[_]*1.4+i[_]*.5+o[_]*3.2,k=.5+.5*Math.sin(O*W),A=G(k**1.9*.75+o[_]*.35),j=q(.9,.15,D)*T,M=T>0?(.5+.5*Math.cos(D*9))*T*.5:0,N=q(.82,.97,l[_])*S,P=q(.35,.85,c[_]),F=K(.115,.155,b),ee=K(.052,.078,b),I=K(F,ee,A);I*=.88+s[_]*.24;let L=I*K(1.3,1.02,P),R=I*K(.98,.99,P),z=I*K(.62,.9,P);j>0&&(L=K(L,.048,j),R=K(R,.03,j),z=K(z,.019,j));let te=S;L=K(.012,L,te),R=K(.01,R,te),z=K(.009,z,te);let B=1-N*.55;p[x]=L*B,p[x+1]=R*B,p[x+2]=z*B,m[_]=.2+S*(.6+C+A*.1+(s[_]-.5)*.08)-j*.1+M*.05-N*.3,h[_]=G(K(.95,.72+(1-A)*.1+P*.12,S)-j*.1+N*.05)}}return n.hMetres=.01,n.normalStrength=1,n.aoAlbedo=.35,n.ao=1,n}function Nn(e,t){let n=pn(e,.08,t),r=Y(t.take(),e,{octaves:2,frequency:Z(e,170),seed:1501,kind:`value`}),i=Y(t.take(),e,{octaves:3,frequency:24,seed:1509}),a=Y(t.take(),e,{octaves:3,frequency:9,seed:1511}),o=n.col,s=n.h,c=n.rgh,l=t.take(!0);n.mtl=l;let u=1/e;for(let t=0;t<e;t++){let n=(t+.5)*u*16,d=Math.floor(n),f=n-d;for(let n=0;n<e;n++){let p=t*e+n,m=p*3,h=(n+.5)*u*16,g=Math.floor(h),_=h-g,v=((g-d)%4+4)%4<2,y=v?_:f,b=v?f:_,x=Math.sin(y*Math.PI),S=x*(.55+.45*Math.sin(b*Math.PI)),C=.5+.5*Math.sin((v?_:f)*34*W+(v?d:g)*1.7),w=.75+C*.5*x,T=.017*(.8+S*.65)*w*(.94+r[p]*.12),E=G(1-x*1.2),D=T*(1-E*.15),O=T*(1-E*.1),k=T*(1+E*.22),A=q(.8,.95,a[p]);D=K(D,.022,A*.4),O=K(O,.023,A*.4),k=K(k,.026,A*.4),o[m]=D,o[m+1]=O,o[m+2]=k,s[p]=.35+S*.55+(i[p]-.5)*.1+(r[p]-.5)*.04,c[p]=G(.115+E*.055+(i[p]-.5)*.03+A*.04-x*.02),l[p]=.18*x*(.6+C*.6)}}return n.hMetres=35e-5,n.normalStrength=1,n.aoAlbedo=.25,n.ao=.6,n.aoLevels=3,n}function Pn(e,t){let n=pn(e,.6,t),r=Y(t.take(),e,{octaves:3,frequency:Z(e,120),seed:1601}),i=Y(t.take(),e,{octaves:2,frequency:Z(e,230),seed:1607,kind:`value`}),a=Y(t.take(),e,{octaves:4,frequency:6,seed:1613}),o=t.take(),s=t.take();X(e,Z(e,40),1619,{jitter:1,radiusVar:.2,f1:o,id:s});let c=n.col,l=n.h,u=n.rgh,d=1/e,f=[.24,.5,.76];for(let t=0;t<e;t++){let n=(t+.5)*d,p=0;for(let e=0;e<3;e++){let t=e===1?.03:.024;p=Math.max(p,q(t,t*.45,Math.abs(n-f[e])))}let m=q(.12,.02,Math.min(n,1-n)),h=(n<.24?0:n<.5?1:n<.76?2:3)*.27;for(let f=0;f<e;f++){let g=t*e+f,_=g*3,v=(f+.5)*d,y=(v+h)*14,b=y-Math.floor(y),x=q(.11,.05,Math.min(b,1-b)),S=q(.93,.985,.5+.5*Math.sin(W*(v*14*3+n*6))),C=G(Math.max(p,x)),w=(1-C)*(1-m*.55),T=s[g]>.94?G((.16-o[g])*14)*(.3+m*.7):0,E=w*q(.3,.8,a[g]),D=.0195*(.9+r[g]*.18)*(1+E*.22),O=C*q(.5,.9,a[g])*.35,k=K(D,.055,O),A=K(D,.05,O),j=K(D*1.02,.045,O);c[_]=k,c[_+1]=A,c[_+2]=j,l[g]=.18+w*.7+T*.18+(r[g]-.5)*.06+(i[g]-.5)*.04-S*w*.3,u[g]=G(K(.92,.6,w*(.5+E*.5))+(i[g]-.5)*.06-T*.05)}}return n.hMetres=.009,n.normalStrength=1,n.aoAlbedo=.35,n.ao=1,n}function Fn(e,t){let n=_t(t),r=on(n),i=new ImageData(n,n),a=i.data,o=1/n,s=!1;switch(e){case`smokePuff`:case`dustPuff`:{let t=e===`dustPuff`,i=t?33:11,s=Y(r.take(),n,{octaves:5,frequency:t?6:4,seed:i+1,mode:t?`billow`:`fbm`}),c=Y(r.take(),n,{octaves:4,frequency:t?14:10,seed:i+3}),l=Y(r.take(),n,{octaves:3,frequency:5,seed:i+7}),u=t?Y(r.take(),n,{octaves:2,frequency:40,seed:i+9,kind:`value`}):null,d=Math.cos(t?2.1:.7),f=Math.sin(t?2.1:.7),p=t?1.15:1.9,m=t?.26:.19;for(let e=0;e<n;e++){let r=(e+.5)*o;for(let i=0;i<n;i++){let h=e*n+i,g=h*4,_=(i+.5)*o-.5,v=r-.5,y=Math.sqrt(_*_+v*v)*2,b=Math.atan2(v,_),x=b+p*(1-y)*(1-y),S=y*.5,C=.5+Math.cos(x)*S,w=.5+Math.sin(x)*S,T=Jt(s,n,C,w)*.62+Jt(c,n,C,w)*.38;u&&(T=T*.86+u[h]*.14);let E=.9+(Jt(l,n,.5+Math.cos(b)*.33,.5+Math.sin(b)*.33)-.5)*2*m,D=q(E,E*(t?.24:.1),y),O=.7+.55*G(.5+(_*d+v*f)*1.6),k=D*(t?.28+T*1.05:.36+T*.92)*O;k*=q(1.02,.86,y)*.02+.98;let A=G(k)*255;a[g]=a[g+1]=a[g+2]=255,a[g+3]=A}}break}case`sparkStreak`:{let e=Y(r.take(),n,{octaves:3,frequency:7,seed:71,signed:!0});for(let t=0;t<n;t++){let r=(t+.5)*o;for(let i=0;i<n;i++){let s=t*n+i,c=s*4,l=(i+.5)*o,u=.5+e[s]*.045*(1-l),d=Math.abs(r-u)*2,f=K(.3,.055,l*l),p=Math.exp(-(d/f)*(d/f)*2.4),m=G(l)**2.6*q(1.005,.965,l),h=Math.exp(-(((1-l)/.07)**2))*Math.exp(-(d/.1)*(d/.1)),g=G(p*m*.85+h*.9);a[c]=a[c+1]=a[c+2]=255,a[c+3]=g*255}}break}case`skidMark`:{s=!0;let e=Y(r.take(),n,{octaves:4,frequency:6,seed:91}),t=Yt(r.take(),e,n,1,0,0,6),i=Y(r.take(),n,{octaves:3,frequency:5,seed:97}),c=Yt(r.take(),i,n,1,0,0,9),l=Y(r.take(),n,{octaves:3,frequency:4,seed:101,signed:!0}),u=Yt(r.take(),l,n,1,0,0,12),d=Y(r.take(),n,{octaves:2,frequency:60,seed:103,kind:`value`});for(let e=0;e<n;e++){let r=(e+.5)*o;for(let i=0;i<n;i++){let o=e*n+i,s=o*4,l=(r-.5)*2,f=Math.abs(l),p=.8+(c[o]-.5)*.34,m=q(p,p*.42,f),h=.62+.38*(.5+.5*Math.sin(W*(l*4.5+u[o]*.25)))**.7,g=.45+t[o]*.95,_=G(m*h*g*(.88+d[o]*.24));a[s]=a[s+1]=a[s+2]=255,a[s+3]=_*255}}break}case`lensDirt`:{let e=Y(r.take(),n,{octaves:3,frequency:3,seed:121}),t=Y(r.take(),n,{octaves:3,frequency:3,seed:127}),i=Y(r.take(),n,{octaves:4,frequency:4,seed:131}),s=Xt(r.take(),i,n,e,t,.3),c=Y(r.take(),n,{octaves:3,frequency:2,seed:137}),l=Y(r.take(),n,{octaves:4,frequency:12,seed:139}),u=r.take(),d=r.take();X(n,Math.max(8,n>>4),149,{jitter:1,radiusVar:.45,f1:u,id:d});let f=r.take(),p=r.take();X(n,Math.max(16,n>>3),151,{jitter:1,radiusVar:.4,f1:f,id:p});let m=new Float32Array(7),h=new Float32Array(7),g=new Float32Array(7),_=new Float32Array(7),v=new Float32Array(7);for(let e=0;e<7;e++){m[e]=J(e,0,157),h[e]=J(e,1,157);let t=J(e,2,157)*Math.PI;g[e]=Math.cos(t),_[e]=Math.sin(t),v[e]=.0016+J(e,3,157)*.004}for(let e=0;e<n;e++){let t=(e+.5)*o;for(let r=0;r<n;r++){let i=e*n+r,y=i*4,b=(r+.5)*o,x=q(.42,.78,c[i]),S=q(.56,.86,s[i]*.75+l[i]*.25)*x,C=d[i]>.9?G((.2-u[i])*9):0,w=p[i]>.86?G((.24-f[i])*11):0,T=G(C*.9+w*.65),E=0;for(let e=0;e<7;e++){let n=b-m[e],r=t-h[e],a=n*g[e]+r*_[e],o=-n*_[e]+r*g[e],s=a*a*.35,c=Math.abs(o-s),u=q(v[e],0,c)*q(.62,.42,Math.abs(a));if(u>0){let e=q(.35,.62,l[i]);E=Math.max(E,u*(.35+e*.65))}}let D=G(S*.55+T*.95+E*.8);a[y]=a[y+1]=a[y+2]=255,a[y+3]=D*255}}break}case`raindrop`:{let e=Y(r.take(),n,{octaves:3,frequency:9,seed:161}),t=new Float32Array(5),i=new Float32Array(5),s=new Float32Array(5);for(let e=0;e<5;e++){let n=J(e,0,167)*W,r=.3+J(e,1,167)*.16;t[e]=.5+Math.cos(n)*r,i[e]=.5+Math.sin(n)*r,s[e]=.035+J(e,2,167)*.045}for(let r=0;r<n;r++){let c=(r+.5)*o;for(let l=0;l<n;l++){let u=r*n+l,d=u*4,f=(l+.5)*o,p=f-.5,m=(c-.5)*.88,h=Math.sqrt(p*p+m*m)*2,g=.62+(e[u]-.5)*.06,_=q(g,g-.1,h),v=q(g-.16,g-.02,h)*_,y=_*(.55+e[u]*.18)+v*.42;for(let e=0;e<5;e++){let n=f-t[e],r=c-i[e],a=Math.sqrt(n*n+r*r);y+=q(s[e],s[e]*.35,a)*.75}a[d]=a[d+1]=a[d+2]=255,a[d+3]=G(y)*255}}break}case`bokeh`:{let e=Math.PI/9,t=Math.cos(e);for(let r=0;r<n;r++){let i=(r+.5)*o;for(let s=0;s<n;s++){let c=(r*n+s)*4,l=(s+.5)*o-.5,u=i-.5,d=Math.sqrt(l*l+u*u)*2,f=Math.atan2(u,l)+.21,p=2*e,m=f-p*Math.floor(f/p)-e,h=t/Math.cos(m)*(1+.035*(1-Math.cos(m*2)))*.94,g=q(h,h-.035,d),_=q(h-.14,h-.03,d)*g,v=Math.cos(d*46)*.03*g*q(.2,.8,d),y=G(g*.62+_*.38+v);a[c]=a[c+1]=a[c+2]=255,a[c+3]=y*255}}break}case`flare`:{let e=Y(r.take(),n,{octaves:3,frequency:6,seed:181});for(let t=0;t<n;t++){let r=(t+.5)*o;for(let i=0;i<n;i++){let s=(t*n+i)*4,c=(i+.5)*o-.5,l=r-.5,u=Math.min(1,Math.sqrt(c*c+l*l)*2),d=Math.atan2(l,c),f=Math.exp(-u*8.5),p=Math.exp(-u*2.6)*.3,m=Math.max(0,Math.cos(d*6))**7*Math.exp(-u*2.1)*.55,h=Jt(e,n,.5+Math.cos(d)*.3,.5+Math.sin(d)*.3)**2.5*Math.exp(-u*3.4)*.35,g=Math.exp(-(((u-.66)/.1)**2))*.16,_=G((f+p+m+h+g)*q(1,.9,u));a[s]=a[s+1]=a[s+2]=255,a[s+3]=_*255}}break}default:for(let e=0;e<n;e++){let t=(e+.5)*o;for(let r=0;r<n;r++){let i=(e*n+r)*4,s=(r+.5)*o-.5,c=t-.5,l=Math.sqrt(s*s+c*c)*2,u=G(1-l);a[i]=a[i+1]=a[i+2]=255,a[i+3]=u*u*(3-2*u)*255}}break}return r.release(),{name:e,img:i,repeatU:s}}function In({img:n,repeatU:r},i){let a=cn(n,{srgb:!1,anisotropy:i});return a.wrapS=r?e:t,a.wrapT=t,a}function Ln(e,t=4,n=.6){let r=e.width,i=r*r,a=e.data,o=new Uint8Array(i);for(let e=0;e<i;e++)o[e]=+(a[e*4+3]>8);let s=new Uint8Array(i),c=new Uint8ClampedArray(i*3);for(let e=0;e<t;e++){s.set(o);for(let e=0,t=0,n=0;e<i;e++,t+=4,n+=3)c[n]=a[t],c[n+1]=a[t+1],c[n+2]=a[t+2];let e=0;for(let t=0;t<r;t++)for(let n=0;n<r;n++){let i=t*r+n;if(s[i])continue;let l=0,u=0,d=0,f=0;for(let e=-1;e<=1;e++){let i=t+e;if(!(i<0||i>=r))for(let e=-1;e<=1;e++){let t=n+e;if(t<0||t>=r)continue;let a=i*r+t;if(!s[a])continue;let o=a*3;l+=c[o],u+=c[o+1],d+=c[o+2],f++}}if(f>0){let t=i*4;a[t]=l/f|0,a[t+1]=u/f|0,a[t+2]=d/f|0,o[i]=1,e++}}if(!e)break}for(let e=0,t=0;e<i;e++,t+=4){let e=a[t+3];if(e>4&&e<210){let r=n+(1-n)*(e/210);a[t]*=r,a[t+1]*=r,a[t+2]*=r}}}function Rn(e,t=.55,n=4){let r=e.width,i=r*r,a=e.data,o=new Float32Array(i);for(let e=0;e<i;e++)o[e]=a[e*4+3]/255;let s=r;for(let e=0;e<n;e++){let e=s>>1;if(e<2)break;let t=new Float32Array(e*e);for(let n=0;n<e;n++){let r=n*2*s,i=(n*2+1)*s;for(let a=0;a<e;a++){let s=a*2,c=a*2+1;t[n*e+a]=(o[r+s]+o[r+c]+o[i+s]+o[i+c])*.25}}o=t,s=e}let c=Math.log2(r/s)|0;for(let e=0;e<r;e++)for(let n=0;n<r;n++){let i=(e*r+n)*4;if(a[i+3]<4)continue;let l=o[(e>>c)*s+(n>>c)],u=1-t*G(l*1.15);a[i]*=u,a[i+1]*=u,a[i+2]*=u}}function zn(e,t,n,r,i){e.save(),e.translate(n*t,r*t),e.scale(t,t),e.beginPath(),e.rect(0,0,1,1),e.clip(),i(),e.restore()}let Bn=(e,t,n)=>`rgb(${Math.round(G(e)*255)},${Math.round(G(t)*255)},${Math.round(G(n)*255)})`;function Vn(e,t,n,r,i,a){let o=Math.min(a,r*.5,i*.5);e.beginPath(),e.moveTo(t+o,n),e.lineTo(t+r-o,n),e.quadraticCurveTo(t+r,n,t+r,n+o),e.lineTo(t+r,n+i-o),e.quadraticCurveTo(t+r,n+i,t+r-o,n+i),e.lineTo(t+o,n+i),e.quadraticCurveTo(t,n+i,t,n+i-o),e.lineTo(t,n+o),e.quadraticCurveTo(t,n,t+o,n),e.closePath()}function Hn(e,t,n,r,i){e.beginPath();for(let a=0;a<2;a++){let o=a===0?-1:1;for(let s=0;s<=26;s++){let c=a===0?s/26:1-s/26,l=t*Math.sin(c**.62*Math.PI)*(1-c*.12);n>0&&(l*=1-n*.34*Math.abs(Math.sin(c*Math.PI*3.5))),r>0&&(l*=1+r*.1*Math.sin(c*Math.PI*22+i));let u=c,d=o*l;a===0&&s===0?e.moveTo(u,d):e.lineTo(u,d)}}e.closePath()}function Un(e,t,n,r,i,a,o,s){e.save(),e.scale(t,t);let c=e.createLinearGradient(0,0,1,0);c.addColorStop(0,Bn(o[0],o[1],o[2])),c.addColorStop(1,Bn(s[0],s[1],s[2])),e.fillStyle=c,Hn(e,n,r,i,a),e.fill(),e.strokeStyle=Bn(o[0]*.55,o[1]*.55,o[2]*.55),e.lineWidth=.022,e.beginPath(),e.moveTo(.02,0),e.lineTo(.96,0),e.stroke(),e.lineWidth=.012,e.beginPath();for(let t=1;t<=3;t++){let r=.22+t*.2;e.moveTo(r,0),e.lineTo(r+.16,-n*.62*Math.sin(r*Math.PI)),e.moveTo(r,0),e.lineTo(r+.16,n*.62*Math.sin(r*Math.PI))}e.stroke(),e.restore()}function Wn(e,t,n){let r=[.2,.42,.14],i=[.62,.52,.2],a=(.82+e()*.36)*n;return[K(r[0],i[0],t)*a,K(r[1],i[1],t)*a,K(r[2],i[2],t)*a]}function Gn(e,t){let n=St(t*977+13),r=t&3,i=t>=12?.55+n()*.35:n()*.22,a=.5,o=.94;e.strokeStyle=Bn(.16,.12,.07),e.lineCap=`round`;let s=.55+n()*.2;if(e.lineWidth=.022,e.beginPath(),e.moveTo(a,o),e.quadraticCurveTo(a+(n()-.5)*.2,o-s*.6,a+(n()-.5)*.3,o-s),e.stroke(),r===2){for(let t=0;t<46;t++){let r=t/45,c=a+(n()-.5)*.02+r*(n()-.5)*.12,l=o-r*(s+.22),u=t&1?1:-1,d=(.2+n()*.1)*(1-r*.45),f=-Math.PI/2+u*(.72+n()*.48),p=Wn(n,i*.7,.75+r*.45);e.strokeStyle=Bn(p[0],p[1],p[2]),e.lineWidth=.014+n()*.008,e.beginPath(),e.moveTo(c,l),e.lineTo(c+Math.cos(f)*d,l+Math.sin(f)*d),e.stroke()}return}if(r===3){let t=5+(n()*3|0);for(let r=0;r<t;r++){let c=.12+r/t*.88,l=a+(n()-.5)*.05,u=o-c*(s+.18);for(let t=-1;t<=1;t+=2){let a=Wn(n,i,.72+c*.5),o=Wn(n,i,.95+c*.4);e.save(),e.translate(l,u),e.rotate(t*(.75+n()*.35)+(t<0?Math.PI:0)),Un(e,.2+n()*.07,.3,0,.6,r*3,a,o),e.restore()}}let r=Wn(n,i,1.05);e.save(),e.translate(a,o-s-.16),e.rotate(-Math.PI/2),Un(e,.2,.3,0,.6,7,r,Wn(n,i,1.2)),e.restore();return}let c=5+(n()*5|0),l=r===0?.8+n()*.2:0,u=r===0?.3:.8;for(let d=0;d<c;d++){let f=d/c,p=-Math.PI/2+(f-.5)*(2.3+n()*.8)+(n()-.5)*.35,m=a+(n()-.5)*.16,h=o-s*(.45+n()*.7),g=.62+f*.55,_=Wn(n,i,g),v=Wn(n,i,g*1.22);e.save(),e.translate(m,h),e.rotate(p),Un(e,.3+n()*.16,r===0?.38:.28,l,u,d*5+t,_,v),e.restore()}}function Kn(e,t){let n=St(t*5231+7),r=.985,i=t===1?.42:t===2?.72:.55,a=t===3?.02:t===1?.03:.048;e.strokeStyle=`rgb(46,38,30)`,e.lineCap=`round`;let o=(r,i,a,s,c,l)=>{let u=r+Math.cos(a)*s,d=i-Math.sin(a)*s;if(e.lineWidth=c,e.beginPath(),e.moveTo(r,i),e.lineTo(u,d),e.stroke(),l<=0||s<.05)return;let f=2+(n()*2|0);for(let e=0;e<f;e++){let e=t===1?.45:.85;o(u,d,a+(n()-.5)*e*2,s*(.58+n()*.2),c*.62,l-1)}};o(.5,r,Math.PI/2,r-i,a,t===3?2:3);let s=t===2?340:260,c=t===1?.34:t===2?.42:t===3?.68:.36,l=t===1?.14:t===3?.42:.36,u=t===1?.3:t===2?.34:t===3?.22:.28;for(let r=0;r<s;r++){let r=0,i=0,a=2;for(;a>1;)r=n()*2-1,i=n()*2-1,a=r*r+i*i;let o=Math.sqrt(a)**.55/Math.max(.001,Math.sqrt(a));r*=o,i*=o;let s=.5+r*l,d=c+i*u;if(t===2){let e=G((d-(c-u))/(u*2));s=.5+r*l*(.15+e*.95)}let f=.42+G(1-(d-(c-u))/(u*2.1))*.95,p=Wn(n,(t===3?.24:.1)+n()*.14,f);e.fillStyle=Bn(p[0],p[1],p[2]);let m=(t===3?.03:.038)*(.55+n()*.9);e.beginPath(),e.ellipse(s,d,m,m*(.7+n()*.5),n()*Math.PI,0,W),e.fill()}}function qn(e,t){let n=St(t*3301+29),r=(t,r,i,a,o,s)=>{e.beginPath();for(let s=0;s<=a;s++){let c=s/a*W,l=i*(1-o*.5+n()*o),u=t+Math.cos(c)*l,d=r+Math.sin(c)*l*.86;s===0?e.moveTo(u,d):e.lineTo(u,d)}e.closePath(),e.fillStyle=s,e.fill()};switch(t){case 0:case 1:case 2:{let e=.3+t*.09;r(.5,.5,.34,9,.5,Bn(e*1.04,e,e*.95)),r(.44,.42,.17,8,.6,Bn(e*1.4,e*1.36,e*1.3)),r(.58,.64,.15,7,.6,Bn(e*.55,e*.54,e*.53));break}case 3:case 4:r(.5,.5,.36,11,.6,Bn(.34,.24,.15)),r(.45,.44,.2,9,.7,Bn(.46,.34,.21));for(let e=0;e<12;e++)r(.2+n()*.6,.2+n()*.6,.03+n()*.03,6,.8,Bn(.26,.18,.11));break;case 5:case 6:{e.save(),e.translate(.14,.5),e.rotate((n()-.5)*.8);let r=t===6?.8:.25;Un(e,.74,.34,t===5?.7:0,.5,t,Wn(n,r,.8),Wn(n,r,1.15)),e.restore();break}case 7:e.strokeStyle=`rgb(58,44,32)`,e.lineCap=`round`,e.lineWidth=.05,e.beginPath(),e.moveTo(.12,.7),e.quadraticCurveTo(.5,.4,.88,.34),e.stroke(),e.lineWidth=.028,e.beginPath(),e.moveTo(.52,.5),e.lineTo(.66,.72),e.stroke();break;case 8:case 9:r(.5,.5,.33,7,.75,`rgb(20,19,20)`),r(.45,.43,.16,6,.8,`rgb(38,36,37)`);break;case 10:e.beginPath(),e.moveTo(.22,.78),e.lineTo(.42,.16),e.lineTo(.74,.36),e.lineTo(.62,.82),e.closePath(),e.fillStyle=`rgba(198,222,228,0.62)`,e.fill(),e.strokeStyle=`rgba(240,252,255,0.9)`,e.lineWidth=.022,e.stroke();break;case 11:e.beginPath(),e.moveTo(.18,.28),e.lineTo(.8,.2),e.lineTo(.74,.76),e.lineTo(.24,.82),e.closePath(),e.fillStyle=`rgb(206,202,190)`,e.fill(),e.beginPath(),e.moveTo(.8,.2),e.lineTo(.74,.76),e.lineTo(.9,.52),e.closePath(),e.fillStyle=`rgb(158,154,144)`,e.fill();break;case 12:for(let t=0;t<14;t++){let t=Wn(n,.2+n()*.5,.7+n()*.6);e.strokeStyle=Bn(t[0],t[1],t[2]),e.lineWidth=.024,e.lineCap=`round`;let r=.5+(n()-.5)*.3;e.beginPath(),e.moveTo(r,.94),e.quadraticCurveTo(r+(n()-.5)*.4,.55,r+(n()-.5)*.7,.14+n()*.3),e.stroke()}break;case 13:e.beginPath(),e.moveTo(.2,.62),e.lineTo(.34,.22),e.lineTo(.78,.3),e.lineTo(.7,.74),e.closePath(),e.fillStyle=`rgb(126,128,132)`,e.fill(),e.beginPath(),e.moveTo(.34,.22),e.lineTo(.78,.3),e.lineTo(.62,.44),e.closePath(),e.fillStyle=`rgb(178,180,184)`,e.fill(),r(.44,.6,.13,8,.7,`rgba(128,58,20,0.75)`);break;case 14:r(.5,.5,.35,8,.6,`rgb(38,37,38)`);for(let e=0;e<16;e++)r(.22+n()*.56,.22+n()*.56,.018+n()*.022,6,.7,`rgb(104,100,94)`);break;default:{let t=e.createRadialGradient(.5,.5,.02,.5,.5,.46);t.addColorStop(0,`rgba(168,146,112,0.72)`),t.addColorStop(.55,`rgba(152,132,102,0.32)`),t.addColorStop(1,`rgba(140,122,96,0)`),e.fillStyle=t,e.beginPath(),e.ellipse(.5,.5,.46,.38,.4,0,W),e.fill();break}}}let Q={gear:0,lap:1,flag:2,timer:3,arrowUp:4,cone:5,warning:6,position:7,speedo:8,trophy:9,pin:10,chevrons:11,pause:12,play:13,sliders:14,camera:15,fuel:16,tyre:17,wrench:18,music:19,clock:20,star:21,check:22,close:23,sun:24,rain:25,arrowLeft:26,arrowRight:27,plus:28,minus:29,target:30,crown:31};function Jn(e,t){e.strokeStyle=`#fff`,e.fillStyle=`#fff`,e.lineWidth=.085,e.lineCap=`round`,e.lineJoin=`round`;let n=(t,n=!0,r=!0)=>{e.beginPath();for(let n=0;n<t.length;n++)(n===0?e.moveTo:e.lineTo).call(e,t[n][0],t[n][1]);n&&e.closePath(),r?e.fill():e.stroke()},r=(t,n,r,i)=>{e.lineWidth=i,e.beginPath(),e.arc(t,n,r,0,W),e.stroke()};switch(t){case Q.gear:e.beginPath();for(let t=0;t<16;t++){let n=t/16*W,r=t%2==0?.4:.3,i=.5+Math.cos(n)*r,a=.5+Math.sin(n)*r;t===0?e.moveTo(i,a):e.lineTo(i,a)}e.closePath(),e.arc(.5,.5,.14,0,W,!0),e.fill();break;case Q.lap:e.lineWidth=.1,e.beginPath(),e.arc(.5,.52,.3,Math.PI*.3,Math.PI*1.72),e.stroke(),n([[.74,.2],[.9,.4],[.64,.44]]);break;case Q.flag:{e.lineWidth=.07,e.beginPath(),e.moveTo(.2,.1),e.lineTo(.2,.92),e.stroke();let t=.62/4,n=.4/4;for(let r=0;r<4;r++)for(let i=0;i<4;i++)i+r&1&&e.fillRect(.24+i*t,.14+r*n,t,n);e.lineWidth=.045,e.strokeRect(.24,.14,.62,.4);break}case Q.timer:r(.5,.56,.31,.085),e.lineWidth=.075,e.beginPath(),e.moveTo(.5,.56),e.lineTo(.5,.36),e.moveTo(.5,.56),e.lineTo(.66,.62),e.stroke(),e.fillRect(.42,.1,.16,.09),e.lineWidth=.06,e.beginPath(),e.moveTo(.5,.19),e.lineTo(.5,.25),e.stroke();break;case Q.arrowUp:n([[.5,.1],[.84,.48],[.62,.48],[.62,.9],[.38,.9],[.38,.48],[.16,.48]]);break;case Q.cone:n([[.5,.1],[.72,.8],[.28,.8]]),e.fillRect(.16,.82,.68,.1),e.globalCompositeOperation=`destination-out`,e.fillRect(.3,.44,.4,.1),e.globalCompositeOperation=`source-over`;break;case Q.warning:e.lineWidth=.1,n([[.5,.12],[.92,.86],[.08,.86]],!0,!1),e.lineWidth=.1,e.beginPath(),e.moveTo(.5,.42),e.lineTo(.5,.62),e.stroke(),e.beginPath(),e.arc(.5,.74,.045,0,W),e.fill();break;case Q.position:e.fillRect(.1,.56,.24,.34),e.fillRect(.38,.34,.24,.56),e.fillRect(.66,.66,.24,.24);break;case Q.speedo:e.lineWidth=.1,e.beginPath(),e.arc(.5,.66,.34,Math.PI*1.08,Math.PI*1.92),e.stroke();for(let t=0;t<=4;t++){let n=Math.PI*(1.1+t*.2);e.lineWidth=.05,e.beginPath(),e.moveTo(.5+Math.cos(n)*.22,.66+Math.sin(n)*.22),e.lineTo(.5+Math.cos(n)*.28,.66+Math.sin(n)*.28),e.stroke()}e.lineWidth=.075,e.beginPath(),e.moveTo(.5,.66),e.lineTo(.7,.44),e.stroke();break;case Q.trophy:n([[.3,.12],[.7,.12],[.66,.48],[.34,.48]]),e.lineWidth=.065,e.beginPath(),e.arc(.24,.24,.12,Math.PI*.5,Math.PI*1.6),e.stroke(),e.beginPath(),e.arc(.76,.24,.12,Math.PI*1.4,Math.PI*.5),e.stroke(),e.fillRect(.45,.48,.1,.22),e.fillRect(.28,.7,.44,.1),e.fillRect(.22,.8,.56,.1);break;case Q.pin:e.beginPath(),e.moveTo(.5,.94),e.bezierCurveTo(.18,.6,.16,.34,.3,.22),e.bezierCurveTo(.44,.08,.7,.12,.78,.3),e.bezierCurveTo(.86,.48,.7,.68,.5,.94),e.closePath(),e.arc(.5,.36,.11,0,W,!0),e.fill();break;case Q.chevrons:e.lineWidth=.11,e.beginPath(),e.moveTo(.18,.5),e.lineTo(.5,.18),e.lineTo(.82,.5),e.stroke(),e.beginPath(),e.moveTo(.18,.82),e.lineTo(.5,.5),e.lineTo(.82,.82),e.stroke();break;case Q.pause:Vn(e,.24,.14,.16,.72,.06),e.fill(),Vn(e,.6,.14,.16,.72,.06),e.fill();break;case Q.play:n([[.26,.12],[.84,.5],[.26,.88]]);break;case Q.sliders:{e.lineWidth=.075;let t=[.26,.5,.74],n=[.68,.36,.58];for(let r=0;r<3;r++)e.beginPath(),e.moveTo(.14,t[r]),e.lineTo(.86,t[r]),e.stroke(),e.beginPath(),e.arc(n[r],t[r],.1,0,W),e.fill();break}case Q.camera:Vn(e,.1,.28,.8,.54,.1),e.fill(),e.fillRect(.34,.18,.24,.12),e.globalCompositeOperation=`destination-out`,e.beginPath(),e.arc(.5,.56,.16,0,W),e.fill(),e.globalCompositeOperation=`source-over`,r(.5,.56,.16,.055);break;case Q.fuel:Vn(e,.16,.14,.42,.74,.08),e.fill(),e.globalCompositeOperation=`destination-out`,e.fillRect(.24,.24,.26,.2),e.globalCompositeOperation=`source-over`,e.lineWidth=.07,e.beginPath(),e.moveTo(.58,.34),e.lineTo(.8,.34),e.lineTo(.8,.6),e.stroke(),e.beginPath(),e.arc(.8,.66,.07,0,W),e.fill();break;case Q.tyre:r(.5,.5,.36,.16),r(.5,.5,.13,.09);for(let t=0;t<8;t++){let n=t/8*W;e.lineWidth=.05,e.beginPath(),e.moveTo(.5+Math.cos(n)*.22,.5+Math.sin(n)*.22),e.lineTo(.5+Math.cos(n)*.29,.5+Math.sin(n)*.29),e.stroke()}break;case Q.wrench:e.save(),e.translate(.5,.5),e.rotate(-Math.PI/4),e.translate(-.5,-.5),Vn(e,.43,.3,.14,.6,.06),e.fill(),e.lineWidth=.13,e.beginPath(),e.arc(.5,.26,.16,Math.PI*.72,Math.PI*.28),e.stroke(),e.restore();break;case Q.music:e.beginPath(),e.ellipse(.3,.74,.14,.11,-.3,0,W),e.fill(),e.beginPath(),e.ellipse(.7,.64,.14,.11,-.3,0,W),e.fill(),e.lineWidth=.065,e.beginPath(),e.moveTo(.43,.74),e.lineTo(.43,.2),e.lineTo(.83,.12),e.lineTo(.83,.64),e.stroke();break;case Q.clock:r(.5,.5,.34,.085),e.lineWidth=.075,e.beginPath(),e.moveTo(.5,.5),e.lineTo(.5,.27),e.moveTo(.5,.5),e.lineTo(.68,.58),e.stroke();break;case Q.star:{let e=[];for(let t=0;t<10;t++){let n=-Math.PI/2+t/10*W,r=t%2==0?.42:.18;e.push([.5+Math.cos(n)*r,.5+Math.sin(n)*r])}n(e);break}case Q.check:e.lineWidth=.13,e.beginPath(),e.moveTo(.16,.52),e.lineTo(.4,.76),e.lineTo(.86,.24),e.stroke();break;case Q.close:e.lineWidth=.12,e.beginPath(),e.moveTo(.2,.2),e.lineTo(.8,.8),e.moveTo(.8,.2),e.lineTo(.2,.8),e.stroke();break;case Q.sun:e.beginPath(),e.arc(.5,.5,.2,0,W),e.fill(),e.lineWidth=.07;for(let t=0;t<8;t++){let n=t/8*W;e.beginPath(),e.moveTo(.5+Math.cos(n)*.28,.5+Math.sin(n)*.28),e.lineTo(.5+Math.cos(n)*.4,.5+Math.sin(n)*.4),e.stroke()}break;case Q.rain:e.beginPath(),e.arc(.36,.4,.17,0,W),e.arc(.6,.36,.21,0,W),e.fill(),e.fillRect(.19,.4,.62,.14),e.lineWidth=.075;for(let t=0;t<3;t++){let n=.28+t*.22;e.beginPath(),e.moveTo(n,.64),e.lineTo(n-.05,.86),e.stroke()}break;case Q.arrowLeft:n([[.14,.5],[.5,.16],[.5,.36],[.88,.36],[.88,.64],[.5,.64],[.5,.84]]);break;case Q.arrowRight:n([[.86,.5],[.5,.16],[.5,.36],[.12,.36],[.12,.64],[.5,.64],[.5,.84]]);break;case Q.plus:e.fillRect(.42,.14,.16,.72),e.fillRect(.14,.42,.72,.16);break;case Q.minus:e.fillRect(.14,.42,.72,.16);break;case Q.target:r(.5,.5,.34,.08),r(.5,.5,.16,.08),e.lineWidth=.07,e.beginPath(),e.moveTo(.5,.04),e.lineTo(.5,.2),e.moveTo(.5,.8),e.lineTo(.5,.96),e.moveTo(.04,.5),e.lineTo(.2,.5),e.moveTo(.8,.5),e.lineTo(.96,.5),e.stroke();break;case Q.crown:n([[.1,.72],[.1,.28],[.3,.48],[.5,.2],[.7,.48],[.9,.28],[.9,.72]]),e.fillRect(.1,.76,.8,.12);break;default:break}}function Yn(e,t=1024){let n=_t(t),r=e===`hudIcons`?8:e===`billboardTree`?2:4,i=typeof document>`u`?new OffscreenCanvas(n,n).getContext(`2d`,{willReadFrequently:!0}):sn(n).ctx;i.clearRect(0,0,n,n);let a=n/r;for(let t=0;t<r;t++)for(let n=0;n<r;n++){let o=t*r+n;zn(i,a,n,t,()=>{switch(e){case`foliage`:Gn(i,o);break;case`billboardTree`:Kn(i,o);break;case`debris`:qn(i,o);break;default:Jn(i,o);break}})}let o=i.getImageData(0,0,n,n);return e===`foliage`?(Rn(o,.42,4),Ln(o,4,.55)):e===`billboardTree`?(Rn(o,.3,5),Ln(o,4,.6)):e===`debris`?Ln(o,3,.7):Ln(o,3,1),{name:e,img:o,cells:r}}function Xn({img:e,cells:n},r){let i=cn(e,{srgb:!0,anisotropy:r});return i.wrapS=i.wrapT=t,{texture:i,cells:n}}function Zn(e){let t=e*e,n=new Uint8Array(t),r=new Float32Array(t),i=Math.min(9,(e>>1)-1),a=2*i+1,o=new Float32Array(a*a);for(let e=-i;e<=i;e++)for(let t=-i;t<=i;t++)o[(e+i)*a+(t+i)]=Math.exp(-(t*t+e*e)*.13850415512465375);let s=(t,n)=>{let s=t/e|0,c=t-s*e;for(let t=-i;t<=i;t++){let l=((s+t)%e+e)%e*e,u=(t+i)*a;for(let t=-i;t<=i;t++){let a=((c+t)%e+e)%e;r[l+a]+=n*o[u+t+i]}}},c=e=>{let i=-1,a=e===1?-1/0:1/0;for(let o=0;o<t;o++){if(n[o]!==e)continue;let t=r[o];(e===1?t>a:t<a)&&(a=t,i=o)}return i},l=St(5349758),u=Math.max(1,t/10|0),d=0;for(;d<u;){let e=l()*t|0;n[e]||(n[e]=1,s(e,1),d++)}for(let e=0;e<4096;e++){let e=c(1);if(e<0)break;n[e]=0,s(e,-1);let t=c(0);if(t<0){n[e]=1,s(e,1);break}if(t===e){n[e]=1,s(e,1);break}n[t]=1,s(t,1)}let f=n.slice(),p=new Int32Array(t);for(let e=d-1;e>=0;e--){let t=c(1);if(t<0)break;n[t]=0,s(t,-1),p[t]=e}n.set(f),r.fill(0);for(let e=0;e<t;e++)n[e]&&s(e,1);for(let e=d;e<t;e++){let t=c(0);if(t<0)break;n[t]=1,s(t,1),p[t]=e}return p}let Qn=Math.PI/180,$n=(e,t,n)=>e<t?t:e>n?n:e,er=(e,t,n)=>e+(t-e)*n,tr=(e,t,n)=>{let r=$n((n-e)/(t-e),0,1);return r*r*(3-2*r)},nr=1.42;function rr(e,t,n,r){return n<=0?r:e<n?r*tr(0,1,e/n):e>t-n?r*tr(0,1,(t-e)/n):r}function ir(e,t,n){let r={x:[],z:[],hw:[],dy:[],end:{x:0,z:0,heading:0},freeDir:[]},i=0,a=0,o=0,s=e[e.length-1].hw??8,c=0;for(let l of e){let e=l.angle!==void 0,u=(l.angle??0)*Qn,d=(l.radius??0)*nr,f=(l.spiral??0)*nr,p,m=0;e?(p=d*Math.abs(u)+f,m=Math.sign(u)/d):p=l.free?t[c]:(l.straight??0)*nr,l.free&&!e&&(r.freeDir.push({x:Math.sin(o),z:Math.cos(o)}),c++);let h=Math.max(1,Math.round(p/8)),g=p/h,_=l.hw??s,v=l.crest??0,y=Math.min(p,l.crestLen??380),b=(p-y)*.5;for(let t=0;t<h;t++){let c=t*g;if(n){r.x.push(i),r.z.push(a),r.hw.push(er(s,_,(c+g)/p));let e=(l.rise??0)*g/p;if(v>0){let t=$n((c-b)/y,0,1),n=$n((c+g-b)/y,0,1),r=e=>v*.5*(1-Math.cos(Math.PI*2*e));e+=r(n)-r(t)}r.dy.push(e)}let u=e?rr(c+g*.5,p,f,m):0,d=o+u*g*.5;i+=Math.sin(d)*g,a+=Math.cos(d)*g,o+=u*g}s=_}return r.end.x=i,r.end.z=a,r.end.heading=o,r}function ar(e){let t=[];for(let n of e)n.free&&n.angle===void 0&&t.push((n.straight??0)*nr);let n=ir(e,t,!1),r=n.freeDir[0],i=n.freeDir[1],a=r&&i?r.x*i.z-r.z*i.x:0,o=0,s=0;if(Math.abs(a)>.001){let e=-n.end.x,t=-n.end.z;o=(e*i.z-t*i.x)/a,s=(t*r.x-e*r.z)/a}return{lens:[Math.max(80,t[0]+o),Math.max(80,t[1]+s)],residual:Math.hypot(n.end.x,n.end.z),adjust:[o,s],det:a,nominal:t}}let or=[{name:`Start/Finish Straight`,straight:1150,hw:4.25,rise:-18,free:!0},{name:`T1 Gateway`,radius:185,angle:85,spiral:60,hw:3.75,rise:-4},{name:`T1 Exit`,straight:120,hw:3.75},{name:`T2 Long Ascent`,radius:520,angle:55,spiral:80,hw:3.8,rise:26},{name:`T3 Skyline`,radius:560,angle:-55,spiral:80,hw:3.8,rise:20,crest:5,crestLen:300},{name:`Ridge Run`,straight:260,hw:3.75,rise:-3},{name:`T4 Cascade`,radius:240,angle:95,spiral:70,hw:3.7,rise:-22},{name:`Back Straight`,straight:380,hw:3.85,rise:-16},{name:`T5 Eagle`,radius:430,angle:40,spiral:70,hw:3.8,rise:8},{name:`T6 Blind Crest`,radius:430,angle:-40,spiral:70,hw:3.8,rise:18,crest:5.5,crestLen:340},{name:`T7 Hairpin`,radius:46,angle:150,spiral:26,hw:3.4,rise:-12},{name:`Hairpin Link`,straight:80,hw:3.3},{name:`T8 Corkscrew`,radius:58,angle:-100,spiral:26,hw:3.25,rise:5},{name:`Technical Link`,straight:70,hw:3.35},{name:`T9 Loop Exit`,radius:95,angle:40,spiral:30,hw:3.5,rise:6},{name:`South Straight`,straight:430,hw:3.8,rise:-14,free:!0},{name:`T10 Rivage`,radius:320,angle:-40,spiral:70,hw:3.85,rise:12},{name:`T11 Rivage Two`,radius:320,angle:40,spiral:70,hw:3.85,rise:-8},{name:`T12 Final Corner`,radius:190,angle:90,spiral:55,hw:3.75,rise:2}],sr=[{name:`Pit Straight`,straight:430,hw:4.25,rise:-6,free:!0},{name:`T1 Cutting`,radius:120,angle:-105,spiral:34,hw:3.85,rise:-7},{name:`T2 Snap`,radius:75,angle:35,spiral:22,hw:3.65,rise:-3},{name:`Mill Straight`,straight:215,hw:3.75,rise:-5},{name:`T3 Millpond`,radius:40,angle:-135,spiral:20,hw:3.8,rise:-2},{name:`T4 Weir`,radius:230,angle:65,spiral:40,hw:3.7,rise:7},{name:`Bank Rise`,straight:175,hw:3.7,rise:11},{name:`T5 Crown`,radius:190,angle:60,spiral:32,hw:3.6,rise:6,crest:2,crestLen:190},{name:`T6 The Plunge`,radius:52,angle:-120,spiral:22,hw:3.35,rise:-19},{name:`Culvert`,straight:105,hw:3.5,rise:-7},{name:`T7 Sluice`,radius:340,angle:-35,spiral:46,hw:3.85,rise:-3},{name:`Kiln Straight`,straight:300,hw:3.95,rise:20,free:!0},{name:`T8 Quarry In`,radius:100,angle:-70,spiral:32,hw:3.6,rise:9},{name:`T9 Quarry Out`,radius:78,angle:-40,spiral:24,hw:3.45,rise:3},{name:`Paddock Link`,straight:145,hw:3.7,rise:-4},{name:`T10 Gate`,radius:70,angle:85,spiral:28,hw:3.8,rise:-3},{name:`T11 Parade`,radius:110,angle:-45,spiral:36,hw:3.9,rise:2},{name:`T12 Mill House`,radius:125,angle:-55,spiral:30,hw:4.05,rise:1},{name:`Approach`,straight:140,hw:4.25,rise:0}],cr=[{name:`Grandstand Straight`,straight:380,hw:5.1,rise:0,free:!0},{name:`T1 Gatehouse`,radius:46,angle:85,spiral:20,hw:4.95,rise:0},{name:`Gatehouse Exit`,straight:60,hw:4.9,rise:0},{name:`T2 Larchwood`,radius:210,angle:45,spiral:46,hw:4.95,rise:0},{name:`T3 Beacon`,radius:195,angle:-45,spiral:44,hw:4.95,rise:0},{name:`Beacon Straight`,straight:110,hw:5,rise:0},{name:`T4 Old Quarry`,radius:46,angle:90,spiral:20,hw:4.8,rise:0},{name:`Quarry Link`,straight:70,hw:4.55,rise:0},{name:`T5 Cooperage`,radius:52,angle:-45,spiral:18,hw:4.55,rise:0},{name:`T6 Cooperage Two`,radius:52,angle:45,spiral:18,hw:4.55,rise:0},{name:`T7 Foundry`,radius:44,angle:80,spiral:20,hw:4.5,rise:0},{name:`Foundry Link`,straight:70,hw:4.55,rise:0},{name:`T8 Kiln`,radius:44,angle:-80,spiral:20,hw:4.55,rise:0},{name:`T9 Toll House`,radius:36,angle:-50,spiral:15,hw:4.8,rise:0},{name:`T10 Weighbridge`,radius:36,angle:50,spiral:15,hw:4.8,rise:0},{name:`Weighbridge Straight`,straight:80,hw:4.9,rise:0},{name:`T11 Signal Box`,radius:90,angle:-55,spiral:30,hw:4.95,rise:0},{name:`T12 Watchtower`,radius:95,angle:40,spiral:30,hw:4.95,rise:0},{name:`Rampart Link`,straight:60,hw:4.95,rise:0},{name:`T13 Signalman`,radius:90,angle:-40,spiral:28,hw:4.95,rise:0},{name:`T14 Rampart`,radius:46,angle:150,spiral:20,hw:5,rise:0},{name:`Viaduct Straight`,straight:700,hw:5.1,rise:0,free:!0},{name:`T15 Kingsgate`,radius:55,angle:90,spiral:30,hw:4.95,rise:0},{name:`Approach`,straight:140,hw:5.1,rise:0}],lr=[{name:`Pit Straight`,straight:800,hw:5.1,rise:-8,free:!0},{name:`T1 Falconer`,radius:62,angle:-80,spiral:30,hw:4.95,rise:-4},{name:`Falconer Exit`,straight:90,hw:4.8,rise:0},{name:`T2 Coppice`,radius:130,angle:-55,spiral:36,hw:4.75,rise:6},{name:`T3 Coppice Two`,radius:150,angle:45,spiral:38,hw:4.75,rise:8},{name:`Sector Link`,straight:400,hw:5,rise:14,free:!0},{name:`T4 Scythe I`,radius:300,angle:-20,spiral:42,hw:4.95,rise:6},{name:`T5 Scythe II`,radius:220,angle:-22,spiral:32,hw:4.9,rise:4,crest:1.8,crestLen:160},{name:`T6 Scythe III`,radius:150,angle:-25,spiral:24,hw:4.75,rise:0},{name:`T7 Scythe IV`,radius:95,angle:-23,spiral:20,hw:4.7,rise:-4},{name:`Scythe Exit`,straight:120,hw:4.9,rise:-6},{name:`T8 Esses One`,radius:260,angle:-24,spiral:44,hw:4.95,rise:-8},{name:`T9 Esses Two`,radius:240,angle:24,spiral:42,hw:4.95,rise:-6},{name:`T10 Esses Three`,radius:280,angle:-22,spiral:44,hw:4.95,rise:-4},{name:`T11 Esses Four`,radius:250,angle:22,spiral:42,hw:4.95,rise:-2},{name:`Back Straight`,straight:480,hw:5.1,rise:-10},{name:`T12 Anvil`,radius:46,angle:-165,spiral:18,hw:4.95,rise:-4},{name:`Anvil Link`,straight:90,hw:4.9,rise:2},{name:`T13 Cistern`,radius:150,angle:75,spiral:38,hw:4.9,rise:6},{name:`Boulevard`,straight:200,hw:5,rise:0},{name:`T14 Chicane In`,radius:40,angle:48,spiral:16,hw:4.9,rise:2},{name:`T15 Chicane Out`,radius:40,angle:-48,spiral:16,hw:4.9,rise:2},{name:`Chicane Exit`,straight:110,hw:4.95,rise:4},{name:`T16 Weir`,radius:150,angle:-55,spiral:38,hw:4.95,rise:2},{name:`T17 Harrow`,radius:240,angle:-35,spiral:44,hw:5,rise:0},{name:`Approach`,straight:150,hw:5.1,rise:0}],ur=[{name:`Start/Finish (Albert I)`,straight:420,hw:4.7,rise:0,free:!0},{name:`T1 Sainte Devote`,radius:60,angle:-80,spiral:24,hw:4.3,rise:4},{name:`Beau Rivage`,straight:200,hw:4.3,rise:10},{name:`T2 Massenet`,radius:95,angle:60,spiral:34,hw:4.2,rise:12},{name:`Casino Plateau`,straight:140,hw:4.15,rise:2},{name:`T3 Casino`,radius:62,angle:-90,spiral:24,hw:4.1,rise:0},{name:`Casino Descent`,straight:90,hw:4.05,rise:-6},{name:`T4 Mirabeau`,radius:52,angle:-95,spiral:20,hw:4,rise:-8},{name:`Hairpin Approach`,straight:55,hw:3.95,rise:-2},{name:`T5 Grand Hotel Hairpin`,radius:45,angle:160,spiral:16,hw:3.9,rise:-6},{name:`T6 Mirabeau Bas`,radius:60,angle:-50,spiral:20,hw:3.95,rise:-4},{name:`T7 Portier`,radius:58,angle:-85,spiral:20,hw:4,rise:-2},{name:`Tunnel`,radius:200,angle:-70,spiral:60,hw:4.5,rise:-2},{name:`Tunnel Exit`,straight:100,hw:4.6,rise:-2},{name:`T8 Nouvelle Chicane`,radius:42,angle:50,spiral:14,hw:4.3,rise:0},{name:`T9 Chicane Out`,radius:42,angle:-50,spiral:14,hw:4.3,rise:0},{name:`Quai des Etats-Unis`,straight:350,hw:4.5,rise:0,free:!0},{name:`T10 Tabac`,radius:70,angle:30,spiral:24,hw:4.2,rise:0},{name:`T11 Piscine In`,radius:70,angle:40,spiral:20,hw:4.15,rise:0},{name:`T12 Piscine In Two`,radius:70,angle:-40,spiral:20,hw:4.1,rise:0},{name:`Piscine Front`,straight:50,hw:4.1,rise:0},{name:`T13 Piscine Out`,radius:50,angle:-45,spiral:16,hw:4.05,rise:0},{name:`T14 Piscine Out Two`,radius:50,angle:45,spiral:16,hw:4.05,rise:0},{name:`T15 Rascasse`,radius:50,angle:-120,spiral:16,hw:4,rise:0},{name:`T16 Antony Noghes`,radius:100,angle:-20,spiral:28,hw:4.5,rise:2},{name:`Approach`,straight:120,hw:4.7,rise:2}],dr=1690;function fr(e){let t=ir(e,ar(e).lens,!0),n=t.x.length;if(n<8)return 0;let r=0,i=0,a=0;for(let e=0;e<=n;e++){let o=(e-1+n)%n,s=e%n,c=(e+1)%n,l=Math.atan2(t.x[s]-t.x[o],t.z[s]-t.z[o]),u=Math.atan2(t.x[c]-t.x[s],t.z[c]-t.z[s])-l;u>Math.PI&&(u-=2*Math.PI),u<-Math.PI&&(u+=2*Math.PI);let d=Math.hypot(t.x[c]-t.x[s],t.z[c]-t.z[s]),f=d>1e-6?u/d:0,p=Math.abs(f)>.0022222222222222222?Math.sign(f):0;p!==0&&p===i?a+=d:(i!==0&&a>=20&&r++,i=p,a=p===0?0:d)}return r}let pr={style:`road`,envelopeBase:0,envelopeCorner:0,cornerR:0,envelopeBraking:0,brakingCount:0,envelopeInner:0,envelopePit:0,earthworkLimit:0,earthworkMax:0,asphaltRunoffSpeed:1/0,barrierHeight:.956,fenceHeight:0},mr={style:`circuit`,envelopeBase:22,envelopeCorner:38,cornerR:500,envelopeBraking:55,brakingCount:3,envelopeInner:16,envelopePit:26,earthworkLimit:9,earthworkMax:30,asphaltRunoffSpeed:55,barrierHeight:1,fenceHeight:4.2},hr={style:`circuit`,envelopeBase:6,envelopeCorner:9,cornerR:500,envelopeBraking:12,brakingCount:0,envelopeInner:4,envelopePit:24,earthworkLimit:9,earthworkMax:30,asphaltRunoffSpeed:0,barrierHeight:1,fenceHeight:3,street:!0,barrierOffset:1.6},gr={timeOfDay:16.5,cloudCover:.35,rain:0,floodlit:!1},_r=[{id:`ashcombe-gp`,name:`Ashcombe Grand Prix`,venue:`Ashcombe`,layout:`Grand Prix`,blurb:`Ten kilometres of mountain sweepers, flat out.`,lengthKm:10.04,corners:fr(or),laps:3,difficulty:2,conditions:gr,venueProfile:pr},{id:`ashcombe-club`,name:`Ashcombe Club`,venue:`Ashcombe`,layout:`Club`,blurb:`Half the length, four times the corner rate.`,lengthKm:4.77,corners:fr(sr),laps:5,difficulty:3,conditions:gr,venueProfile:pr},{id:`thornbury-night`,name:`Thornbury Night Circuit`,venue:`Thornbury`,layout:`Night Circuit`,blurb:`Raced under lights. Fifteen corners in five kilometres.`,lengthKm:5.07,corners:fr(cr),laps:5,difficulty:3,conditions:{timeOfDay:21.6,cloudCover:.15,rain:0,floodlit:!0},venueProfile:mr},{id:`marchbank-autodrome`,name:`Marchbank Autodrome`,venue:`Marchbank`,layout:`Autodrome`,blurb:`Flat-out esses and a hairpin at 275 km/h.`,lengthKm:6.6,corners:fr(lr),laps:4,difficulty:2,conditions:{timeOfDay:11.4,cloudCover:.5,rain:0,floodlit:!1},venueProfile:mr},{id:`monte-carlo`,name:`Monte Carlo Grand Prix`,venue:`Monte Carlo`,layout:`Street Circuit`,blurb:`Armco, harbour and seventeen corners. No room for error.`,lengthKm:4.17,corners:fr(ur),laps:4,difficulty:3,conditions:{timeOfDay:17.6,cloudCover:.15,rain:0,floodlit:!1,sunAzimuthOffset:-135,hazeBoost:.15,seaMix:.5,floodAlwaysOn:!0},venueProfile:hr}],vr={"ashcombe-gp":or,"ashcombe-club":sr,"thornbury-night":cr,"marchbank-autodrome":lr,"monte-carlo":ur},yr=null;function br(e){if(!e)return!1;for(let t of _r)if(t.id===e)return!0;return!1}function xr(){try{return typeof window>`u`||typeof localStorage>`u`?null:localStorage.getItem(`horizondrive.circuit`)}catch{return null}}function Sr(){if(br(yr))return yr;let e=xr();return br(e)?e:_r[0].id}function Cr(e){return br(e)?(yr=e,!0):(console.warn(`[circuits] ignoring unknown circuit id "${e}"`),!1)}function wr(e){let t=e!==void 0&&br(e)?e:Sr();return vr[t]??or}function Tr(e){let t=e!==void 0&&br(e)?e:Sr();for(let e of _r)if(e.id===t)return e;return _r[0]}function Er(e){return Tr(e).venueProfile}function Dr(e){return Math.max(e.envelopeBase,e.envelopeCorner,e.envelopeBraking,e.envelopeInner,e.envelopePit)}function Or(e){let t=wr(e),n=[],r=0;for(let e of t)r+=e.angle??0;Math.abs(Math.abs(r)-360)>1e-9&&n.push(`Σangle = ${r}°, must be exactly ±360`);for(let e of t){if(e.angle===void 0)continue;let t=(e.radius??0)*Math.abs(e.angle)*Qn,r=e.spiral??0;t<r&&n.push(`${e.name}: spiral ${r} exceeds arc ${t.toFixed(1)} — heading will be wrong`)}let i=0;for(let e of t)e.free&&e.angle===void 0&&i++;i!==2&&n.push(`${i} free straights, must be exactly 2`);let a=ar(t);i===2&&Math.abs(a.det)<.35&&n.push(`|det| = ${Math.abs(a.det).toFixed(3)} — free straights too near parallel (floor 0.35)`);for(let e=0;e<a.lens.length;e++)a.lens[e]<150&&n.push(`free straight ${e} solves to ${a.lens[e].toFixed(0)} m — under the 150 m floor`);let o=0;for(let e of t){let t=!!e.free&&e.angle===void 0,r=e.angle===void 0?t?a.lens[o]??0:(e.straight??0)*nr:(e.radius??0)*nr*Math.abs(e.angle)*Qn+(e.spiral??0)*nr;t&&o++;let i=e.crest??0;if(i<=0)continue;let s=Math.min(r,e.crestLen??380),c=2*.0016*(s/(2*Math.PI))**2;i>c&&n.push(`${e.name}: crest ${i} m over an effective ${s.toFixed(0)} m exceeds ${c.toFixed(1)} m — the vertical-curvature limiter will flatten it away. Lengthen crestLen; raising crest against a fixed length does nothing.`)}let s=ir(t,a.lens,!0),c=0;for(let e=0;e<s.x.length;e++){let t=(e+1)%s.x.length;c+=Math.hypot(s.x[t]-s.x[e],s.z[t]-s.z[e])}let l=1/0,u=-1/0,d=1/0,f=-1/0;for(let e=0;e<s.x.length;e++)s.x[e]<l&&(l=s.x[e]),s.x[e]>u&&(u=s.x[e]),s.z[e]<d&&(d=s.z[e]),s.z[e]>f&&(f=s.z[e]);let p=Math.max(u-l,f-d)*.5,m=_r.find(t=>t.id===e),h=m?Dr(m.venueProfile):0,g=p+h+26;return g>=dr&&n.push(`plan reaches ${g.toFixed(0)} m (chebyshev ${p.toFixed(0)} + envelope ${h} + batter 26) — over the ${dr} m far-field wall`),{id:e,ok:n.length===0,errors:n,angleSum:r,freeCount:i,det:a.det,residual:a.residual,solved:a.lens,planLength:c}}for(let e of _r)try{let t=Or(e.id);t.ok||console.error(`[circuits] "${e.id}" is invalid:\n  ${t.errors.join(`
  `)}`)}catch(t){console.error(`[circuits] "${e.id}" could not be validated`,t)}let kr=2e3,Ar=kr*2,jr=8192,Mr=-8192*.5,Nr=jr/511,Pr=new Float32Array(256),Fr=new Float32Array(256);for(let e=0;e<256;e++){let t=(e+.5)/256*Math.PI*2;Pr[e]=Math.cos(t),Fr[e]=Math.sin(t)}function Ir(e,t,n){let r=Math.imul(e,374761393)^Math.imul(t,668265263)^Math.imul(n,1274126177);return r=Math.imul(r^r>>>13,1274126177),(r^r>>>16)>>>0}function Lr(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*a*(a*(a*6-15)+10),c=o*o*o*(o*(o*6-15)+10),l=Ir(r,i,n)&255,u=Ir(r+1,i,n)&255,d=Ir(r,i+1,n)&255,f=Ir(r+1,i+1,n)&255,p=Pr[l]*a+Fr[l]*o,m=Pr[u]*(a-1)+Fr[u]*o,h=Pr[d]*a+Fr[d]*(o-1),g=Pr[f]*(a-1)+Fr[f]*(o-1),_=p+s*(m-p);return(_+c*(h+s*(g-h)-_))*1.42}function $(e,t,n,r){let i=0,a=.5,o=1,s=0;for(let c=0;c<n;c++)i+=a*Lr(e*o,t*o,r+c*7919),s+=a,a*=.5,o*=2.02;return i/s}function Rr(e,t,n,r){let i=0,a=.5,o=1,s=0,c=1;for(let l=0;l<n;l++){let n=1-Math.abs(Lr(e*o,t*o,r+l*131));n*=n,n*=c,c=n*2.4,c>1&&(c=1),i+=n*a,s+=a,a*=.52,o*=2.07}return i/s}let zr=[{x:-1480,z:1420,r:780,h:205,s:311},{x:1660,z:1150,r:650,h:172,s:733},{x:-1240,z:-1700,r:840,h:222,s:977},{x:1840,z:-1380,r:580,h:148,s:1231}],Br=[{x:900,z:-960,r:440,h:84,s:401},{x:-1585,z:300,r:300,h:112,s:431},{x:560,z:1560,r:375,h:70,s:457}],Vr=.9239,Hr=-.3827,Ur=.848,Wr=.5299,Gr=$(0,11.3,3,419)*620;function Kr(e){return $(e*58e-5,11.3,3,419)*620+Math.sin(e*85e-5)*260-Gr}function qr(e,t){if(Xr!==null)return ni(e,t);let n=$(e*34e-5,t*34e-5,2,11)*250,r=$(e*34e-5+4.7,t*34e-5-2.3,2,23)*250,i=e+n,a=t+r;Math.sqrt(e*e+t*t);let o=e*Ur+t*Wr,s=-e*Wr+t*Ur,c=Math.abs(s-Kr(o)),l=360+$(o*.0011,4.4,2,421)*200,u=1-U(l,l+950,c),d=1-u,f=$(e*61e-5+2.9,t*61e-5,3,71)*330,p=U(880+f,1780+f,c),m=U(.18,.86,$(o*78e-5,9.4,2,1601));p=gt(p+m*.42*U(.1,.75,d),0,1);let h=gt(.3+.72*d+.45*p,0,1.5),g=22+$(i*82e-5,a*82e-5,4,7)*34*h+$(i*.0031,a*.0031,3,19)*8*(.3+.7*h)+$(i*.003+5.5,a*.003-2.2,2,233)*8*u;g+=d*70;let _=(c-(660+$(o*9e-4,8.8,2,431)*250))/215;g-=Math.exp(-_*_)*23*d;let v=Rr(i*.00126,a*.00126,4,137);g+=(v-.4)*44*h,p>0&&(p*=p,g+=p*(112+152*Rr(i*.0012,a*.0012,5,101)));for(let n=0;n<zr.length;n++){let r=zr[n],o=e-r.x,s=t-r.z,c=o*o+s*s;if(c>=r.r*r.r)continue;let l=1-U(.06,1,Math.sqrt(c)/r.r);l=l*l*(3-2*l),g+=l*r.h*(.48+.74*Rr(i*.0021+r.s*.01,a*.0021,4,r.s))}for(let n=0;n<Br.length;n++){let r=Br[n],o=e-r.x,s=t-r.z;if(o*o+s*s>=r.r*1.9*(r.r*1.9))continue;let c=o+$(e*.0016,t*.0016,2,r.s)*120,l=s+$(e*.0016+3.3,t*.0016,2,r.s+8)*120,u=1-U(.86,1,Math.sqrt(c*c+l*l)/r.r);g+=u*r.h*(.94+.06*$(i*.004,a*.004,2,r.s+14))}{let n=-e*Hr+t*Vr,r=e*Vr+t*Hr-(210+$(n*.0013,6.1,3,1301)*330+Math.sin(n*.0019)*120),o=U(-170,30,r),s=1-U(300,900,r),c=U(.25,.75,d)*(1-p*.55);g+=o*s*c*(46+30*Rr(i*.0019,a*.0019,3,1307))}let y=Math.sin(o*.0042)*95+$(o*.0021,.37,3,55)*130,b=(s-Kr(o)-y)/130;return g-=Math.exp(-b*b)*9.5*u,g>186&&(g=186+74*(1-Math.exp(-(g-186)/74))),g<-14&&(g=-14-8*(1-Math.exp((g+14)/8))),g}function Jr(e,t,n){let r=.55+.85*U(340,1180,n);return($(e*.0085,t*.0085,3,601)*1.55+Lr(e*.032,t*.032,607)*.2)*r}function Yr(e,t,n){let r=U(.6,1,n);if(r<=0)return 0;let i=U(.52,.8,$(e*.0045,t*.0045,2,1451));return i<=0?0:U(.38,.66,Rr(e*.028,t*.028,2,1453))*i*r*4.2}let Xr=null,Zr=-8192*.5,Qr=jr/255;function $r(e,t,n){let r=Xr;if(!r)return 0;let i=(e-Zr)*r.invCell,a=(t-Zr)*r.invCell;i<0?i=0:i>255&&(i=255),a<0?a=0:a>255&&(a=255);let o=i|0,s=a|0,c=o<255?o+1:255,l=s<255?s+1:255,u=i-o,d=a-s,f=r.g,p=(s*256+o)*5+n,m=(s*256+c)*5+n,h=(l*256+o)*5+n,g=(l*256+c)*5+n,_=f[p]+(f[m]-f[p])*u;return _+(f[h]+(f[g]-f[h])*u-_)*d}let ei=new Float32Array(4);function ti(e,t){let n=Xr,r=(e-Zr)*n.invCell,i=(t-Zr)*n.invCell;r<0?r=0:r>255&&(r=255),i<0?i=0:i>255&&(i=255);let a=r|0,o=i|0,s=a<255?a+1:255,c=o<255?o+1:255,l=r-a,u=i-o,d=n.g,f=(o*256+a)*5,p=(o*256+s)*5,m=(c*256+a)*5,h=(c*256+s)*5;for(let e=0;e<4;e++){let t=d[f+e]+(d[p+e]-d[f+e])*l,n=d[m+e]+(d[h+e]-d[m+e])*l;ei[e]=t+(n-t)*u}}function ni(e,t){let n=9+46*$r(e,t,1),r=$(e*.0016,t*.0016,2,5011)*n,i=$(e*.0016+3.9,t*.0016-1.7,2,5023)*n;ti(e+r,t+i);let a=ei[0],o=ei[1],s=ei[2],c=ei[3];if(o>.004){let n=e+$(e*34e-5,t*34e-5,2,11)*250,r=t+$(e*34e-5+4.7,t*34e-5-2.3,2,23)*250;a+=$(n*.0011,r*.0011,4,5031)*26*o;let i=Rr(n*.0016,r*.0016,4,5037);a+=(i-.42)*42*o}return a+=$(e*.004,t*.004,2,5041)*1.1*(1-s)*(1-c),a>186&&(a=186+74*(1-Math.exp(-(a-186)/74))),a<-14&&(a=-14-8*(1-Math.exp((a+14)/8))),a}function ri(e,t){ti(e,t);let n=ei[1],r=ei[2];return(1-ei[3])*(1-.9*r)*(.3+.7*Math.min(1,n*1.6))}function ii(){try{let e=wr(),t=ar(e),n=ir(e,t.lens,!0),r=n.x.length;if(r<16)return null;let i=new Int32Array(r);{let n=0,a=0;for(let o=0;o<e.length;o++){let s=e[o],c=s.angle!==void 0,l;l=c?(s.radius??0)*nr*Math.abs((s.angle??0)*(Math.PI/180))+(s.spiral??0)*nr:s.free?t.lens[a++]:(s.straight??0)*nr;let u=Math.max(1,Math.round(l/8));for(let e=0;e<u&&n<r;e++)i[n++]=o}for(;n<r;)i[n++]=e.length-1}let a=new Float32Array(r),o=0,s=0;{let e=0;for(let t=0;t<r;t++)a[t]=e,e+=n.dy[t];o=e;for(let e=0;e<r;e++)s+=a[e];s/=r}let c=1/0,l=-1/0,u=1/0,d=-1/0;for(let e=0;e<r;e++){let t=n.x[e],r=n.z[e];t<c&&(c=t),t>l&&(l=t),r<u&&(u=r),r>d&&(d=r)}let f=(c+l)*.5,p=(u+d)*.5,m=new Float32Array(r),h=new Float32Array(r);for(let e=0;e<r;e++)m[e]=n.x[e]-f,h[e]=n.z[e]-p;c-=f,l-=f,u-=p,d-=p;let g=new Uint8Array(r),_=1/0,v=!1,y=-1;for(let t=0;t<r;t++){let n=e[i[t]].name;n===`Tunnel`&&(g[t]=1,v=!0,m[t]<_&&(_=m[t])),y<0&&n===`Quai des Etats-Unis`&&(y=t)}y<0&&(y=r*.6|0),v||(_=c);let b=-1;for(let t=0;t<r;t++)e[i[t]].name===`T15 Rascasse`&&(b=t);b<0&&(b=r-1);let x=new Float32Array(r);for(let e=0;e<r;e++){let t=y-e,n=e-b;x[e]=gt(1-Math.max(0,t,n)/45,0,1)}let S=[],C=[];for(let e=y;e<r;e++)S.push(m[e]),C.push(h[e]);for(let e=0;e<r&&i[e]===0&&!(h[e]>h[y]+40);e++)S.push(m[e]),C.push(h[e]);let w=S.length;if(w<8)return null;let T=1/0,E=-1/0,D=1/0,O=-1/0,k=-1/0;for(let e=0;e<w;e++)S[e]<T&&(T=S[e]),S[e]>E&&(E=S[e]),C[e]<D&&(D=C[e]),C[e]>O&&(O=C[e]),C[e]>k&&(k=C[e]);let A=(e,t)=>{let n=!1;for(let r=0,i=w-1;r<w;i=r++){let a=C[r],o=C[i];if(a>t!=o>t){let s=(t-a)/(o-a);e<S[r]+(S[i]-S[r])*s&&(n=!n)}}return n},j=u-85,M=_-62,N=c-420,P=l+420,F=u-420,ee=d+420,I=new Float64Array(r);for(let e=0;e<r;e++)I[e]=6+a[e];let L=new Float32Array(256*256*5),R=e=>{for(let t=0;t<256;t++){let n=Zr+t*Qr;for(let i=0;i<256;i++){let o=Zr+i*Qr,s=(t*256+i)*5,c=Math.min(40,$(n*42e-5,9.1,2,6103)*95+$(n*.0021,3.7,2,6101)*38),l=Math.min(50,$(o*42e-5,5.3,2,6107)*95+$(o*.0021,7.9,2,6109)*38),u=o-(M+c),d=n-(j+l),f=gt(.5+.5*(d-u)/130,0,1),p=d+(u-d)*f-130*f*(1-f),_=1/0,y=1/0,b=-1;if(o>N&&o<P&&n>F&&n<ee)for(let e=0;e<r;e++){let t=o-m[e],r=n-h[e],i=t*t+r*r;g[e]===1?i<y&&(y=i):i<_&&(_=i,b=e)}let k=Math.sqrt(_),R=Math.sqrt(y),z=1/0;for(let e=0;e<w;e++){let t=o-S[e],r=n-C[e],i=t*t+r*r;i<z&&(z=i)}let te=Math.sqrt(z),B=o>T&&o<E&&n>D&&n<O&&A(o,n),ne=te-24,re=B?Math.max(0,-ne):te+24,ie=Math.min(Math.max(p,0),re),ae=32*U(180,700,ie)+128*U(560,1850,ie)+130*U(1750,3400,ie),oe=b>=0?1-U(70,260,k):0,se=b>=0?6+a[b]:6,ce=6+ae;ce+=(se-ce)*oe;let le=v?24*Math.exp(-(R*R)*(1/14400)):0;if(ce+=le,b>=0&&x[b]>0){let e=6+a[b],t=I[b]-e;if(t<-1){let n=gt((-t-1)*.5,0,1)*x[b],r=B?I[b]+.6:e-t;ce+=(r-ce)*oe*n}}let ue=Math.max(-p,0),de=e-(.55+2.65*U(15,60,ue)+9.5*U(60,380,ue)),fe=U(-34,26,-p),pe=ce+(de-ce)*fe,me=0;if(B){let t=Math.max(0,ne),n=e-(.55+2.05*U(15,42,t)+3.6*U(42,95,t));me=U(-12,10,ne),pe+=(n-pe)*me}let he=+(pe<e-.35),ge=(1-he)*(1-U(10,46,ie))*(1-U(70,130,Math.min(k,R)))*(1-fe),_e=gt((ae+le)*(1/150),0,1)*(1-fe)*(1-me)*(1-.85*oe);L[s]=pe,L[s+1]=_e,L[s+2]=Math.max(he,ge),L[s+3]=he,L[s+4]=ge}}},z=(e,t)=>{let n=(e-Zr)/Qr,r=(t-Zr)/Qr;n<0?n=0:n>255&&(n=255),r<0?r=0:r>255&&(r=255);let i=n|0,a=r|0,o=i<255?i+1:255,s=a<255?a+1:255,c=n-i,l=r-a,u=L[(a*256+i)*5],d=L[(a*256+o)*5],f=L[(s*256+i)*5],p=L[(s*256+o)*5],m=u+(d-u)*c;return m+(f+(p-f)*c-m)*l},te=0;for(let e=0;e<r;e++){let t=(e+1)%r;te+=Math.hypot(m[t]-m[e],h[t]-h[e])}let B=Math.max(.5,te/r),ne=Math.max(1,Math.round(240/B*1.5/Math.sqrt(3))),re=()=>{let e=new Float64Array(r),t=new Float64Array(r);for(let t=0;t<r;t++)e[t]=z(m[t],h[t]);for(let n=0;n<3;n++){let n=0;for(let t=-ne;t<=ne;t++)n+=e[(t%r+r)%r];let i=1/(2*ne+1);for(let a=0;a<r;a++)t[a]=n*i,n+=e[(a+ne+1)%r]-e[((a-ne)%r+r)%r];let a=e;e=t,t=a}let n=1/0;for(let t=0;t<r;t++)I[t]=e[t]+a[t]-s-o*t/r,I[t]<n&&(n=I[t]);return n},ie=2;for(let e=0;e<4;e++){R(ie);let e=re()-4;if(Math.abs(e-ie)<.05){ie=e;break}ie=e}return R(ie),{invCell:1/Qr,g:L,seaLevel:ie,shelf:ie+4,westEdge:M+150,southEdge:k+25}}catch(e){return console.warn(`[terrain] harbour landform derivation failed; alpine fallback`,e),null}}function ai(e,t,n,r,i){return t+.5*i*(n-e+i*(2*e-5*t+4*n-r+i*(3*(t-n)+r-e)))}function oi(e,t,n,r,i){return .5*(n-e+i*(2*(2*e-5*t+4*n-r)+3*i*(3*(t-n)+r-e)))}function si(e,t,n){return Ir(e,t,n)*23283064365386963e-26+Ir(e,t,n+7919)*23283064365386963e-26-1}function ci(e,t){let n=127.5*(e+1)+t;return n<0?0:n>255?255:Math.round(n)}function li(e,t){let n=255*(.5+.5*(e/(1+Math.abs(e))))+t;return n<0?0:n>255?255:Math.round(n)}function ui(e,t,n,r){let i=U(.66,1.35,r);if(i<=0)return 0;let a=n*.045+$(e*9e-4,t*9e-4,2,907)*1.7+$(e*.0077,t*.0077,2,913)*.55,o=($(a*1.7,91.3,3,917)-.5)*2.2+($(a*4.3,17.7,2,919)-.5)*.8,s=.3+.7*$(e*.0021+31,t*.0021,2,911);return o*1.15*i*s}function di(e,t,n,r){let i=t-1,a=Math.floor(n),o=Math.floor(r),s=n-a,c=r-o,l=gt(a-1,0,i),u=gt(a,0,i),d=gt(a+1,0,i),f=gt(a+2,0,i),p=0,m=0,h=0,g=0;for(let n=0;n<4;n++){let r=gt(o-1+n,0,i)*t,a=ai(e[r+l],e[r+u],e[r+d],e[r+f],s);n===0?p=a:n===1?m=a:n===2?h=a:g=a}return ai(p,m,h,g,c)}function fi(e,t,n,r){let i=t-1,a=n<0?0:n>i?i:n,o=r<0?0:r>i?i:r,s=a|0,c=o|0,l=s<i?s+1:i,u=c<i?c+1:i,d=a-s,f=o-c,p=e[c*t+s],m=e[c*t+l],h=e[u*t+s],g=e[u*t+l],_=p+(m-p)*d;return _+(h+(g-h)*d-_)*f}function pi(e,t,n,r,i){let a=t*t,o=new Float32Array(a),s=new Int32Array(a),c=new Float32Array(a),l=new Float32Array(a),u=new Float32Array(8),d=4096,f=new Int32Array(d),p=[1,-1,0,0,1,1,-1,-1],m=[0,0,1,-1,1,-1,1,-1],h=new Float32Array(8);for(let e=0;e<8;e++)h[e]=1/((e<4?1:Math.SQRT2)*n);for(let g=0;g<r;g++){let r=1/0,g=-1/0;for(let t=0;t<a;t++){let n=e[t];n<r&&(r=n),n>g&&(g=n)}let _=g>r?(d-1)/(g-r):0;f.fill(0);for(let t=0;t<a;t++)f[(e[t]-r)*_|0]++;let v=0;for(let e=d-1;e>=0;e--){let t=f[e];f[e]=v,v+=t}for(let t=0;t<a;t++)s[f[(e[t]-r)*_|0]++]=t;o.fill(1),c.fill(0);for(let n=0;n<a;n++){let r=s[n],a=r/t|0,l=r-a*t;if(l===0||a===0||l===t-1||a===t-1)continue;let d=e[r],f=0,g=0,_=0;for(let n=0;n<8;n++){let i=d-e[r+m[n]*t+p[n]];if(i<=0){u[n]=0;continue}let a=i*h[n],o=a*Math.sqrt(a);u[n]=o,f+=o,a>g&&(g=a,_=i)}if(f<=0)continue;let v=o[r],y=v/f;for(let e=0;e<8;e++)u[e]>0&&(o[r+m[e]*t+p[e]]+=u[e]*y);let b=g-.035;if(b<=0)continue;let x=1/2600*v,S=3.4*(x>=1?1:x**.45)*(b>1.2?1.2:b)*i[r],C=_*.55;S>C&&(S=C),c[r]=-S}mi(c,t,2,l);for(let t=0;t<a;t++)e[t]+=c[t];hi(e,t,n,1)}return o}function mi(e,t,n,r){let i=r??new Float32Array(t*t);for(let r=0;r<n;r++){i.set(e);for(let n=1;n<t-1;n++){let r=n*t;for(let n=1;n<t-1;n++){let a=r+n;e[a]=(i[a-t-1]+2*i[a-t]+i[a-t+1]+2*i[a-1]+4*i[a]+2*i[a+1]+i[a+t-1]+2*i[a+t]+i[a+t+1])*.0625}}}}function hi(e,t,n,r){let i=t*t,a=new Float32Array(i),o=.95*n;for(let n=0;n<r;n++){a.fill(0);for(let n=1;n<t-1;n++){let r=n*t;for(let n=1;n<t-1;n++){let i=r+n,s=e[i],c=s-e[i-1]-o,l=s-e[i+1]-o,u=s-e[i-t]-o,d=s-e[i+t]-o,f=c>0?c:0,p=l>0?l:0,m=u>0?u:0,h=d>0?d:0,g=f+p+m+h;if(g<=0)continue;let _=g*.18,v=_/g;a[i]-=_,f>0&&(a[i-1]+=f*v),p>0&&(a[i+1]+=p*v),m>0&&(a[i-t]+=m*v),h>0&&(a[i+t]+=h*v)}}for(let t=0;t<i;t++)e[t]+=a[t]}}function gi(e,t,n){let r=new Float32Array(t*t);for(let i=0;i<n;i++){for(let n=1;n<t-1;n++){let i=n*t;for(let n=1;n<t-1;n++){let a=i+n;r[a]=(e[a-t-1]+e[a-t]+e[a-t+1]+e[a-1]+e[a]+e[a+1]+e[a+t-1]+e[a+t]+e[a+t+1])*.1111111111111111}}for(let n=1;n<t-1;n++){let i=n*t;for(let n=1;n<t-1;n++){let t=i+n,a=r[t]-e[t];e[t]+=a>0?a*.62:a*.16}}}}let _i=new Float32Array(8),vi=new Float32Array(8),yi=new Float32Array(8);_i[ht.Asphalt]=1,vi[ht.Asphalt]=1,yi[ht.Asphalt]=.004,_i[ht.Grass]=.62,vi[ht.Grass]=2.2,yi[ht.Grass]=.03,_i[ht.Dirt]=.74,vi[ht.Dirt]=1.7,yi[ht.Dirt]=.042,_i[ht.Gravel]=.66,vi[ht.Gravel]=2.1,yi[ht.Gravel]=.06,_i[ht.Sand]=.48,vi[ht.Sand]=3.4,yi[ht.Sand]=.034,_i[ht.Kerb]=.85,vi[ht.Kerb]=1.2,yi[ht.Kerb]=.07,_i[ht.Water]=.3,vi[ht.Water]=4,yi[ht.Water]=.01;function bi(e){Xr=Er().street===!0?ii():null;let t=e>=.7?2048:1024;function n(){let n=t>>1,r=Ar/(n-1),i=n*n,a=new Float32Array(i),o=new Float32Array(i);for(let e=0;e<n;e++){let t=-2e3+e*r,i=e*n;for(let e=0;e<n;e++){let n=-2e3+e*r;if(a[i+e]=qr(n,t)+$(n*.026,t*.026,2,953)*.9+Lr(n*.082,t*.082,967)*.38,Xr!==null)o[i+e]=ri(n,t);else{let r=Math.abs(-n*Wr+t*Ur-Kr(n*Ur+t*Wr));o[i+e]=.42+.58*U(300,1e3,r)}}}hi(a,n,r,e>=.7?4:3);let s=pi(a,n,r,e>=.7?6:4,o);gi(a,n,2);let c=new Float32Array(i),l=1/Math.log(2601);for(let e=0;e<i;e++)c[e]=gt(Math.log(1+s[e])*l,0,1);let u=new Float32Array(i);for(let e=0;e<i;e++)u[e]=U(.5,.94,c[e])*5.6*(.45+.55*o[e]);mi(u,n,3);for(let e=0;e<i;e++)a[e]-=u[e];let d=new Float32Array(i);d.set(a),mi(d,n,2,new Float32Array(i));for(let e=0;e<i;e++)a[e]+=(d[e]-a[e])*(.85*(1-U(18,210,s[e])));if(Xr!==null)for(let e=0;e<n;e++){let t=-2e3+e*r,i=e*n;for(let e=0;e<n;e++){let n=-2e3+e*r,o=$r(n,t,2);if(o>.02){let r=(o>1?1:o)*.9;a[i+e]+=($r(n,t,0)-a[i+e])*r}}}let f=new Float32Array(i);for(let e=0;e<n;e++){let t=e>0?e-1:0,i=e<n-1?e+1:n-1,o=e*n,s=t*n,c=i*n,l=1/((i-t)*r);for(let e=0;e<n;e++){let t=e>0?e-1:0,i=e<n-1?e+1:n-1,u=(a[o+i]-a[o+t])/((i-t)*r),d=(a[c+e]-a[s+e])*l;f[o+e]=Math.sqrt(u*u+d*d)}}let p=new Float32Array(t*t),m=Ar/(t-1),h=1/r;for(let e=0;e<t;e++){let r=-2e3+e*m,i=(r+kr)*h,o=e*t;for(let e=0;e<t;e++){let t=-2e3+e*m,s=(t+kr)*h,c=Xr===null?di(a,n,s,i)+Jr(t,r,Math.sqrt(t*t+r*r)):di(a,n,s,i)+Jr(t,r,Math.sqrt(t*t+r*r))*(1-.9*$r(t,r,2)),l=fi(f,n,s,i);l>.6&&(c+=ui(t,r,c,l),c+=Yr(t,r,l)),p[o+e]=c}}return{heights:p,flowField:c}}function r(){let e=new Float32Array(512*512);for(let t=0;t<512;t++){let n=Mr+t*Nr,r=t*512;for(let t=0;t<512;t++)e[r+t]=qr(Mr+t*Nr,n)}if(hi(e,512,Nr,3),Xr!==null){let t=new Float32Array(512*512);for(let e=0;e<512;e++){let n=Mr+e*Nr,r=e*512;for(let e=0;e<512;e++)t[r+e]=ri(Mr+e*Nr,n)}pi(e,512,Nr,5,t),gi(e,512,1);for(let t=0;t<512;t++){let n=Mr+t*Nr,r=t*512;for(let t=0;t<512;t++){let i=Mr+t*Nr,a=$r(i,n,2);a>.02&&(e[r+t]+=($r(i,n,0)-e[r+t])*((a>1?1:a)*.9))}}}else pi(e,512,Nr,5,new Float32Array(512*512).fill(1)),gi(e,512,1);let t=new Uint8Array(512*512*4);for(let n=0;n<512;n++){let r=n>0?n-1:0,i=n<511?n+1:511,a=n*512,o=r*512,s=i*512,c=1/((i-r)*Nr);for(let r=0;r<512;r++){let i=r>0?r-1:0,l=r<511?r+1:511,u=(e[a+l]-e[a+i])/((l-i)*Nr),d=(e[s+r]-e[o+r])*c,f=1/Math.sqrt(u*u+d*d+1),p=(a+r)*4;t[p]=ci(-u*f,si(r,n,3313)),t[p+1]=ci(-d*f,si(r,n,3319)),t[p+2]=0,t[p+3]=255}}return{far:e,farData:t}}let i={...r(),...n()};return{...i,biome:new Si(i).buildBiome()}}function xi({heights:e,data:t,res:n,cell:r}){let i=1/(r*r),a=1/0,o=-1/0;for(let s=0;s<n;s++){let c=s>0?s-1:0,l=s<n-1?s+1:n-1,u=s*n,d=c*n,f=l*n,p=1/((l-c)*r);for(let c=0;c<n;c++){let l=c>0?c-1:0,m=c<n-1?c+1:n-1,h=u+c,g=e[h],_=e[u+l],v=e[u+m],y=e[d+c],b=e[f+c],x=(v-_)/((m-l)*r),S=(b-y)*p,C=(_+v+y+b-4*g)*i,w=h*4,T=1/Math.sqrt(x*x+S*S+1);t[w]=ci(-x*T,si(c,s,5171)),t[w+1]=ci(-S*T,si(c,s,6217)),t[w+2]=li(C*r*20,si(c,s,7433)),g<a&&(a=g),g>o&&(o=g)}}return{data:t,min:a,max:o}}var Si=class{res;cell;invCell;heights;biomeCell;far;farData;flowField;flowRes=0;flowCell=1;sgx=0;sgz=0;constructor(e){this.res=Math.sqrt(e.heights.length),this.cell=Ar/(this.res-1),this.invCell=1/this.cell,this.heights=e.heights,this.far=e.far,this.farData=e.farData,this.flowField=e.flowField,this.flowRes=this.res>>1,this.flowCell=Ar/(this.flowRes-1),this.biomeCell=Ar/511}fAt(e,t){return this.far[(t<0?0:t>511?511:t)*512+(e<0?0:e>511?511:e)]}farHeightGrad(e,t){let n=(e-Mr)/Nr,r=(t-Mr)/Nr,i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0;for(let e=0;e<4;e++){let t=a-1+e,n=this.fAt(i-1,t),r=this.fAt(i,t),s=this.fAt(i+1,t),g=this.fAt(i+2,t),_=ai(n,r,s,g,o),v=oi(n,r,s,g,o);e===0?(c=_,f=v):e===1?(l=_,p=v):e===2?(u=_,m=v):(d=_,h=v)}return this.sgx=ai(f,p,m,h,s)/Nr,this.sgz=oi(c,l,u,d,s)/Nr,ai(c,l,u,d,s)}farWeight(e,t){let n=e<0?-e:e,r=t<0?-t:t;return U(1690,1990,n>r?n:r)}hAt(e,t){let n=this.res-1,r=e<0?0:e>n?n:e,i=t<0?0:t>n?n:t;return this.heights[i*this.res+r]}sampleHeight(e,t){let n=(e+kr)*this.invCell,r=(t+kr)*this.invCell,i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=ai(ai(this.hAt(i-1,a-1),this.hAt(i,a-1),this.hAt(i+1,a-1),this.hAt(i+2,a-1),o),ai(this.hAt(i-1,a),this.hAt(i,a),this.hAt(i+1,a),this.hAt(i+2,a),o),ai(this.hAt(i-1,a+1),this.hAt(i,a+1),this.hAt(i+1,a+1),this.hAt(i+2,a+1),o),ai(this.hAt(i-1,a+2),this.hAt(i,a+2),this.hAt(i+1,a+2),this.hAt(i+2,a+2),o),s),l=this.farWeight(e,t);return l>0?c+(this.farHeightGrad(e,t)-c)*l:c}sampleFlow(e,t){return this.flowRes===0?0:fi(this.flowField,this.flowRes,(e+kr)/this.flowCell,(t+kr)/this.flowCell)}buildBiome(){let e=new Uint8Array(512*512*4),t=this.biomeCell;for(let n=0;n<512;n++){let r=-2e3+n*t;for(let i=0;i<512;i++){let a=-2e3+i*t,o=(n*512+i)*4,s=this.sampleHeight(a,r),c=gt($(a*72e-5+13.7,r*72e-5-4.1,3,811)*.4+.55,0,1),l=gt($(a*.0017,r*.0017,3,823)*.66+.5,0,1)**1.3,u=gt($(a*.0052,r*.0052,2,829)*.62+.5,0,1),d=gt($(a*.0011+7,r*.0011,2,839)*.7+.5,0,1),f=gt(Xr===null?(1-U(6,42,s))*(.25+1.1*d):(1-U(Xr.seaLevel+1,Xr.seaLevel+9,s))*(.45+.9*d),0,1),p=this.sampleFlow(a,r),m=U(.3,.8,p),h=U(.42,.88,p);e[o]=gt(c*(1-.82*m),0,1)*255,e[o+1]=gt(l*(1-.55*h),0,1)*255,e[o+2]=u*255,e[o+3]=gt(Math.max(f,h*.92),0,1)*255}}return e}};7*Math.PI/180;let Ci=Math.PI/180,wi=.16,Ti=.0016;7*Ci;function Ei(e){let t=Sr(),n=wr(t),r=ar(n),i=ir(n,r.lens,!0),a=i.x.length,o=[];if(Er().street===!0){let e=0,t=0;for(let i of n){let n=i.angle!==void 0,a;a=n?(i.radius??0)*nr*Math.abs((i.angle??0)*Ci)+(i.spiral??0)*nr:i.free?r.lens[t++]:(i.straight??0)*nr;let s=Math.max(1,Math.round(a/8));i.name===`Tunnel`&&o.push({i0:e,i1:e+s}),e+=s}}let s=new Float64Array(a),c=new Float64Array(a),l=new Float64Array(a);for(let e=0;e<a;e++)s[e]=i.x[e],c[e]=i.z[e],l[e]=i.hw[e];let u=1/0,d=-1/0,f=1/0,p=-1/0;for(let e=0;e<a;e++)s[e]<u&&(u=s[e]),s[e]>d&&(d=s[e]),c[e]<f&&(f=c[e]),c[e]>p&&(p=c[e]);let m=(u+d)*.5,h=(f+p)*.5;for(let e=0;e<a;e++)s[e]-=m,c[e]-=h;let g=new Float64Array(a);for(let e=0;e<a;e++){let t=(e+1)%a;g[e]=Math.max(.5,Math.hypot(s[t]-s[e],c[t]-c[e]))}let _=g.reduce((e,t)=>e+t,0)/a,v=new Float64Array(a);for(let t=0;t<a;t++)v[t]=e(s[t],c[t]);let y=Di(v,240/_),b=new Float64Array(a),x=0,S=0;for(let e=0;e<a;e++)b[e]=x,x+=i.dy[e];for(let e=0;e<a;e++)S+=b[e];S/=a;for(let e=0;e<a;e++)y[e]+=b[e]-S-x*e/a;for(let e=0;e<40;e++){for(let e=0;e<a;e++){let t=gt(y[e],v[e]-18,v[e]+18);y[e]+=(t-y[e])*.35}Oi(y,g,wi,400),ki(y,_,Ti,200)}let C=Di(y,12/_);for(let e=0;e<4;e++)Oi(C,g,wi,3e3),ki(C,_,Ti,1200);return Oi(C,g,wi,4e3),{n:a,x:s,y:C,z:c,hw:l,raw:v,circuitId:t,closure:r.residual,freeAdjust:[r.adjust[0]??0,r.adjust[1]??0],det:r.det,freeLens:r.lens,covered:o}}function Di(e,t){let n=e.length,r=Float64Array.from(e),i=new Float64Array(n);if(t<.4)return r;let a=Math.max(1,Math.round(t*1.5/Math.sqrt(3)));for(let e=0;e<3;e++){let e=0;for(let t=-a;t<=a;t++)e+=r[(t%n+n)%n];let t=1/(2*a+1);for(let o=0;o<n;o++)i[o]=e*t,e+=r[(o+a+1)%n]-r[((o-a)%n+n)%n];let o=r;r=i,i=o}return r}function Oi(e,t,n,r){let i=e.length;for(let a=0;a<r;a++){let r=0;for(let a=0;a<i;a++){let o=(a+1)%i,s=e[o]-e[a],c=t[a],l=Math.abs(s)-n*c;if(l>0){let t=Math.sign(s)*l*.5;e[o]-=t,e[a]+=t,l>r&&(r=l)}}if(r<1e-4)break}}function ki(e,t,n,r){let i=e.length,a=n*t*t;for(let t=0;t<r;t++){let t=0;for(let n=0;n<i;n++){let r=e[(n-1+i)%i],o=e[(n+1)%i],s=r-2*e[n]+o,c=Math.abs(s)-a;c>0&&(e[n]+=Math.sign(s)*c*.5,c>t&&(t=c))}if(t<1e-5)break}}new j,new j,new j,new j,new j,new j;function Ai(e){let t=e*e,n=new Float32Array(t),r=new Float32Array(t),i=new Float32Array(t),a=new Float32Array(t),o=new Float32Array(t);for(let t=0;t<e;t++){let s=(t+.5)/e;for(let c=0;c<e;c++){let l=(c+.5)/e,u=t*e+c,d=It(l,s,7,4211),f=Lt(l,s,7,4211),p=(Nt(.5,s*96,96,313)-.5)*.66+(Nt(.5,s*32,32,907)-.5)*.34,m=.35+.85*Nt(l*6,s*6,6,411),h=Ft(l,s,{octaves:4,frequency:3,seed:77});r[u]=d,i[u]=f,a[u]=p*m,o[u]=h,n[u]=.52*(1-f)+.26*d+.22*(a[u]+.5)}}let s=ln(n,e,1.5,{heightScale:.0016,tileMetres:1.2}),c=new ImageData(e,e),l=new ImageData(e,e),u=c.data,d=l.data;for(let e=0,n=0;e<t;e++,n+=4){let t=U(.38,.72,o[e]),s=(r[e]-.5)*.34+a[e]*.5-i[e]*.1,c=(.565+s*.15)*(1-t)+(.415+s*.07)*t,l=(.578+s*.15)*(1-t)+(.42+s*.07)*t,f=(.594+s*.15)*(1-t)+(.408+s*.07)*t;u[n]=c*255,u[n+1]=l*255,u[n+2]=f*255,u[n+3]=255,d[n]=255,d[n+1]=(.4+i[e]*.1+t*.42+a[e]*.12)*255,d[n+2]=(1-t*.62)*255,d[n+3]=255}return{alb:c,nrm:s,orm:l}}function ji(){return new Promise((e,t)=>{let n=indexedDB.open(`horizon-drive-terrain`,1);n.onupgradeneeded=()=>n.result.createObjectStore(`base`),n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error),n.onblocked=()=>t(Error(`Terrain cache blocked`))})}async function Mi({id:e,detail:t,family:n}){Cr(e);let r=`${location.pathname}:${t}:${n}`,i;try{i=await ji();let e=await new Promise((e,t)=>{let n=i.transaction(`base`).objectStore(`base`).get(`last`);n.onsuccess=()=>e(n.result),n.onerror=()=>t(n.error)});if(e?.key===r)return i.close(),e.fields}catch{}let a=bi(t);if(i){try{let e=i.transaction(`base`,`readwrite`);e.objectStore(`base`).put({key:r,fields:a},`last`),await new Promise(t=>{e.oncomplete=e.onabort=()=>t()})}catch{}i.close()}return a}self.onmessage=async({data:e})=>{try{if(`heights`in e){let t=xi(e);self.postMessage(t,{transfer:[t.data.buffer]})}else if(`atlases`in e){let t=e.atlases.map(e=>Yn(e)),n=e.masks.map(([e,t])=>Fn(e,t)),r=Ai(e.zinc),i=[...t.map(e=>e.img),...n.map(e=>e.img),...Object.values(r)];self.postMessage({sprites:t,masks:n,zinc:r},{transfer:i.map(e=>e.data.buffer)})}else if(`surfaces`in e){let t=[],n=[];for(let r of e.surfaces){let e=_n(r);t.push([r,e]);for(let t of[e.albedo,e.normal,e.orm,e.height])t&&n.push(t.data.buffer)}self.postMessage(t,{transfer:n})}else{let t=await Mi(e),n=new Si(t),r=Ei((e,t)=>n.sampleHeight(e,t));self.postMessage({fields:t,design:r},{transfer:Object.values(t).map(e=>e.buffer)})}}catch(e){console.warn(`Background preparation failed`,e),self.postMessage(null)}}})();