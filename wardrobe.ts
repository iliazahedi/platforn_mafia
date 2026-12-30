import * as T from "three";
// Each row follows the film portrait order. Shoulder breadth, leg reach, upper arm,
// waist, hem length, lead foot and signed turn, fabric dye and recovery timing.
const specs = `220 881 345 174 32 18 261c24 41
202 915 350 145 18 -34 37262a 24
175 865 315 128 35 22 d6c7ad 36
212 898 339 151 42 -27 75523b 29
181 903 329 127 14 31 49202c 22
206 872 337 158 15 -18 71533b 34
178 896 326 130 51 24 281f2e 31
192 885 328 149 20 -13 302535 38
172 870 312 123 31 33 912e25 23
223 854 341 177 12 -23 583929 44
176 899 325 124 48 -32 211827 25
197 860 331 159 32 17 695039 37
182 872 316 131 43 -28 394139 32
216 916 356 155 28 36 513428 26
173 892 327 122 56 19 182654 39
228 923 362 153 38 -39 291522 21
177 904 330 129 54 16 70432e 42
214 868 346 172 23 -21 653033 33
178 894 318 139 50 14 334863 40
180 881 325 128 33 -29 634128 30
213 924 348 149 16 37 70242b 19
171 892 320 121 53 -31 392333 28
207 867 339 156 37 16 684238 35
174 904 333 122 45 -22 344455 36
179 882 315 129 48 25 3b343c 31
176 905 329 124 44 -36 962c19 21
172 872 322 130 33 21 965c2e 34
211 920 356 144 54 -19 586b89 40
178 893 322 132 51 17 c2b68c 37
231 891 359 177 21 -34 39424d 24
191 901 337 139 24 38 424b5a 23
209 905 341 154 36 -28 30432a 32
174 922 332 123 52 24 252538 36
218 895 344 163 39 -22 81552c 39
195 914 349 143 50 31 1c2234 25
173 868 320 125 46 -20 692431 32
212 875 338 168 41 23 334445 38
183 915 341 129 18 -39 3e492c 19
201 887 337 150 54 12 794523 43
174 882 321 126 43 -17 60272d 37
171 907 325 123 56 28 675276 35
199 889 342 145 29 -21 534634 29
176 919 331 127 54 23 b3a6ac 39
233 870 357 179 12 -41 673622 17
181 902 336 131 42 39 17316d 20
201 862 328 162 47 -16 493723 45
238 925 364 166 23 43 352f32 15
173 894 326 121 49 -35 681225 26
207 918 350 146 55 15 232322 40
228 909 354 165 27 -32 3a4351 23
177 911 328 126 52 33 701d2a 24
227 931 363 152 51 -43 42101e 16
238 880 356 181 29 36 26242d 21
193 887 331 142 17 -16 54362c 33
178 881 326 123 31 27 78362a 28
208 869 334 160 30 -25 304154 36
196 914 348 144 37 38 1e1e28 21
173 878 314 128 39 -19 bca982 35
217 908 347 154 25 28 172839 26
180 855 318 136 46 -22 796252 36
174 885 321 133 53 14 574231 44
204 913 346 148 34 -29 50352c 24
230 853 349 185 26 32 c2b392 23
171 880 316 126 45 -24 755343 35
175 907 324 122 56 21 412452 39
201 924 353 141 49 -17 23212a 42
215 858 343 165 54 16 543d2e 41
197 916 352 139 48 -38 212635 22
172 895 318 127 57 29 d8c599 35
184 918 337 128 17 -40 564935 18
190 909 334 138 23 35 474e58 21
179 897 327 135 49 -18 35263b 40
198 871 329 156 34 12 32252b 34
173 859 320 137 42 -37 724037 28
202 856 342 166 52 18 554938 44
211 883 339 157 55 -14 c4ae81 43
196 904 336 143 39 31 55302a 24
170 917 332 121 48 -33 252031 27
178 901 328 125 54 34 941d29 22
227 862 348 181 40 -27 734638 33
210 929 359 136 22 44 431825 16
201 896 335 153 32 -23 46342d 32
217 911 349 160 24 35 22322e 23
224 874 343 169 35 -30 43302b 30`
  .split("\n")
  .map((s) => s.split(" "));
export function pattern(id: number) {
  const [w, l, a, b, h, r, c, t] = specs[id];
  return {
    chest: +w / 1000,
    leg: +l / 1000,
    upper: +a / 1000,
    waist: +b / 1000,
    hem: +h / 100,
    turn: +r / 100,
    lead: Math.sign(+r),
    dye: parseInt(c, 16),
    ease: +t / 100,
  };
}
export function skirt(id: number) {
  const s = pattern(id),
    p = [],
    uv = [],
    idx = [],
    rows = 18,
    cols = 64;
  for (let j = 0; j <= rows; j++)
    for (let k = 0; k <= cols; k++) {
      const u = j / rows,
        v = k / cols,
        a = (v - 0.5) * 6.06;
      const pleat =
        Math.sin((8 + (id % 7)) * a + u * 0.53) * (0.002 + u * 0.009);
      const radius = 0.167 + (s.hem * 0.169 + 0.003) * u + pleat;
      p.push(
        radius * Math.sin(a),
        0.081 -
          u * s.hem +
          u * u * (0.013 * Math.cos(a * 4) + 0.04 * Math.cos(a)),
        radius * 0.77 * Math.cos(a),
      );
      uv.push(v * 3, u * 2);
      if (j && k) {
        const n = j * (cols + 1) + k;
        idx.push(n - 1, n, n - cols - 1, n - 1, n - cols - 1, n - cols - 2);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const v = geo.attributes.position,
    rest = v.array.slice();
  return {
    geo,
    animate(t: number, stride: number, drop: number, legs: T.Vector3[][]) {
      for (let i = 0; i < v.count; i++) {
        const u = Math.floor(i / (cols + 1)) / rows,
          x = rest[i * 3],
          z = rest[i * 3 + 2],
          bend = u * u;
        v.setXYZ(
          i,
          x +
            bend *
              (s.turn * 0.08 * stride + 0.012 * Math.sin(5.46 * t + z * 9)),
          rest[i * 3 + 1] + bend * drop * 0.003,
          z +
            bend *
              (0.014 * Math.sin(t * 4.098 + x * 10) +
                stride * (z > 0 ? 0.16 : -0.056) +
                Math.max(z, 0) * drop * 0.022),
        );
      }
      // Fit the moving hem around the thigh and shin at each ring.
      for (let row = 1; row <= rows; row++) {
        const start = row * (cols + 1),
          y = v.getY(start);
        if (y > 0.05) continue;
        const centers = legs.map(([knee, ankle], k) => {
          const [a, b] =
            y >= knee.y
              ? [new T.Vector3((k ? 1 : -1) * s.waist * 0.59, 0, 0), knee]
              : [knee, ankle];
          return a
            .clone()
            .lerp(
              b,
              T.MathUtils.clamp((a.y - y) / Math.max(0.001, a.y - b.y), 0, 1),
            );
        });
        for (let k = start; k <= start + cols; k++) {
          let x = v.getX(k),
            z = v.getZ(k);
          const r = Math.hypot(x, z) || 0.01,
            dx = x / r,
            dz = z / r;
          let extent = r;
          for (const c of centers) {
            const parallel = c.x * dx + c.z * dz,
              side = c.x * dz - c.z * dx;
            const reach =
              parallel + Math.sqrt(Math.max(0, 0.0121 - side * side));
            if (Math.abs(side) < 0.16)
              extent = Math.max(
                extent,
                reach *
                  (1 - T.MathUtils.smoothstep(Math.abs(side), 0.105, 0.16)),
              );
          }
          v.setX(k, dx * extent);
          v.setZ(k, dz * extent);
        }
      }
      v.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
