"""Tide of Stars • the meridian, the star chart and two celestial tracks.

meshes() returns (name, material index, vertices, triangles) for each part.
Coordinates are right handed, Z up. The face of the dial looks along -Y.
The four independent groups are balanced about the origin. Rotate around Y.
No DCC, numerical library or other package required.
"""
from math import cos, sin, pi, sqrt, tau, radians

BRONZE, GOLD, LIGHT, GLASS = 5, 6, 7, 8
METALS = {BRONZE: 'Bronze', GOLD: 'Gold', LIGHT: 'Light', GLASS: 'Lapis'}
ORIGIN = (0., 0., 0.)
X, Z, FRONT = (1., 0., 0.), (0., 0., 1.), (0., -1., 0.)


def _add(a, b):
    return a[0]+b[0], a[1]+b[1], a[2]+b[2]


def _mul(a, s):
    return a[0]*s, a[1]*s, a[2]*s


def _sub(a, b):
    return a[0]-b[0], a[1]-b[1], a[2]-b[2]


def _cross(a, b):
    return a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]


def _unit(a):
    return _mul(a, 1./sqrt(sum(v*v for v in a)))


def _plane(a, tilt=0.):
    """Local (radial, tangent, normal) frame, tilted about its radius."""
    c, s = cos(a), sin(a)
    u = (c, 0., s)
    v = (-s*cos(tilt), -sin(tilt), c*cos(tilt))
    return u, v, _cross(u, v)


def _at(frame, x, y=0., z=0., base=ORIGIN):
    u, v, n = frame
    return _add(base, _add(_add(_mul(u, x), _mul(v, y)), _mul(n, z)))


def _polar(a, r, depth=0.):
    return r*cos(a), -depth, r*sin(a)


def _circle(width, sides):
    return [(width*cos(i*tau/sides), width*sin(i*tau/sides)) for i in range(sides)]


def _chamfer(w, h, b):
    """Half width, half thickness, bevel radius."""
    return [(w, h-b), (w-b, h), (-w+b, h), (-w, h-b),
            (-w, -h+b), (-w+b, -h), (w-b, -h), (w, -h+b)]


class _Group:
    """Accumulate closed, consistently wound surfaces by alloy."""
    def __init__(self, name):
        self.name = name
        self.batches = {m: ([], []) for m in METALS}

    def export(self):
        return [(self.name + '_' + METALS[m], m, v, f)
                for m, (v, f) in self.batches.items() if v]

    def rows(self, mat, rows, loop=False, poles=None):
        # Consecutive cross-sections run counterclockwise when viewed
        # from the next station. End caps use a central vertex.
        vertices, faces = self.batches[mat]
        rows = list(rows)
        start, n = len(vertices), len(rows[0])
        for row in rows:
            vertices.extend(row)
        for k in range(len(rows) if loop else len(rows)-1):
            lo, hi = start + k*n, start + ((k+1) % len(rows))*n
            for i in range(n):
                j = (i+1) % n
                faces.extend(((lo+i, lo+j, hi+j), (lo+i, hi+j, hi+i)))
        if loop:
            return
        end = len(vertices)-n
        if poles is None:
            poles = [tuple(sum(c)/n for c in zip(*row)) for row in (rows[0], rows[-1])]
        c = len(vertices)
        vertices.extend(poles)
        for i in range(n):
            j = (i+1) % n
            faces.extend(((c, start+j, start+i), (c+1, end+i, end+j)))

    def rim(self, mat, radius, wire, depth=0., start=0., sweep=tau, steps=256,
            sides=6, frame=(X, Z, FRONT), center=ORIGIN, profile=None):
        """Lathe a profile into a complete hoop or a capped arc."""
        count = max(3, round(steps*sweep/tau))
        closed = sweep == tau
        if profile is None:
            profile = _circle(wire, sides)
        rows = []
        for i in range(count if closed else count+1):
            a = start + sweep*i/count
            c, s = cos(a), sin(a)
            rows.append([_at(frame, c*(radius+x), s*(radius+x), depth-z, center)
                         for x, z in profile])
        self.rows(mat, rows, closed)

    def pearl(self, mat, center, r, n=10, lat=6, frame=(X, Z, FRONT)):
        rows = []
        for k in range(1, lat):
            a = pi*(k/lat-.5)
            rows.append([_at(frame, x, y, r*sin(a), center)
                         for x, y in _circle(r*cos(a), n)])
        self.rows(mat, rows, poles=(_at(frame, 0, 0, -r, center), _at(frame, 0, 0, r, center)))

    def wire(self, mat, points, width, normal=FRONT, sides=6):
        rows = []
        for i, point in enumerate(points):
            axis = _unit(_sub(points[min(i+1, len(points)-1)], points[max(0, i-1)]))
            x = _unit(_cross(normal, axis))
            y = _cross(axis, x)
            w = width[i] if isinstance(width, list) else width
            rows.append([_at((x, y, axis), a, b, 0., point) for a, b in _circle(w, sides)])
        self.rows(mat, rows)

    def seal(self, mat, frame, center, profile, sections, tip=0.):
        """Extrude and facet a convex or star-shaped silhouette."""
        rows = [[_at(frame, x*scale, y*scale, d, center) for x, y in profile]
                for d, scale in sections]
        self.rows(mat, rows, poles=(_at(frame, 0, 0, sections[0][0], center),
                                    _at(frame, 0, 0, sections[-1][0]+tip, center)))


def _kite(outside, inside, width):
    return [(outside, 0.), (0., width), (-inside, 0.), (0., -width)]


def _star(length, width, waist):
    return [(length, 0), (waist, waist), (0, width), (-waist, waist),
            (-length, 0), (-waist, -waist), (0, -width), (waist, -waist)]


def _compass(g, a):
    """Spear-shaped cloisonné plaque with two hollow flame vanes."""
    frame = _plane(a)
    hub = _polar(a, .877)
    # The outer facet has a high shoulder and a long taper towards the eclipse.
    outer = _kite(.123, .221, .065)
    g.seal(BRONZE, frame, hub, outer, [(-.021, .92), (-.014, 1.), (.022, 1.), (.029, .92)])
    g.seal(GOLD, frame, hub, outer, [(.026, .96), (.034, .94), (.038, .86)])
    g.seal(GLASS, frame, hub, outer, [(.036, .83), (.043, .77)], .032)
    # An inset ray and the four-point compass glint on top of the glass.
    g.seal(GOLD, frame, hub, _kite(.083, .146, .014), [(.053, 1.), (.067, .94)], .014)
    g.seal(GOLD, frame, hub, _star(.055, .053, .012), [(.055, 1.), (.068, .97)], .017)
    g.seal(LIGHT, frame, hub, _kite(.036, .058, .012), [(.076, 1.), (.082, .92)], .012)
    for sign in (-1, 1):
        # A bent vane, traced from the tip of the spear to the outer track.
        points, widths = [], []
        for k in range(20):
            t = k/19.
            x = -.190 + .248*t
            y = sign*(.005 + .101*t + .022*sin(pi*t) - .035*t**7)
            points.append(_at(frame, x, y, .014+.022*sin(pi*t), hub))
            widths.append(.0018+.0032*sin(pi*t)**1.5)
        g.wire(GOLD, points, widths)
        # Parallel decorative split in the vane.
        points = [_at(frame, -.142+.176*t, sign*(.029+.067*t+.010*sin(pi*t)), .022, hub)
                  for t in (k/12. for k in range(13))]
        g.wire(BRONZE, points, .0027)
        g.pearl(LIGHT, points[-1], .0056)


def _meridian():
    g = _Group('Meridian')
    # Faceted main hoop, two edge mouldings and a thin lapis channel.
    g.rim(BRONZE, .899, 0., profile=_chamfer(.012, .012, .003))
    g.rim(GOLD, .907, .0032, .011)
    g.rim(GOLD, .891, .0028, .011)
    g.rim(GLASS, .899, 0., .012, profile=_chamfer(.0036, .0016, .0007), steps=192)
    g.rim(GOLD, .936, .0032, -.003, sides=8)
    for k in range(240):
        a = k*tau/240
        if min(k % 60, 60-k % 60) <= 3:
            continue
        long, medium = k % 10 == 0, k % 5 == 0
        r = .844 if long else (.857 if medium else .873)
        w = .0036 if long else (.0026 if medium else .0017)
        h = (.890-r)/2
        profile = [(h, -w), (h, w), (-h, .55*w), (-h, -.55*w)]
        g.seal(GOLD if k % 2 == 0 or medium else BRONZE, _plane(a), _polar(a, r+h), profile,
               [(-.004, 1.), (.005, 1.)])
        if medium:
            g.wire(GOLD, [_polar(a, .909, -.003), _polar(a, .936, -.003)], .0023)
        if long:
            g.pearl(LIGHT, _polar(a, .899, .014), .0058, 8, 5)
    for k in range(4):
        _compass(g, k*pi/2)
        a = k*pi/2+pi/4
        center = _polar(a, .899)
        frame = _plane(a)
        g.seal(BRONZE, frame, center, _kite(.078, .093, .033),
               [(-.014, .94), (.012, 1.), (.021, .90)])
        g.seal(GOLD, frame, center, _kite(.073, .086, .030), [(.018, 1.), (.026, .91)])
        g.seal(GLASS, frame, center, _kite(.056, .068, .022), [(.024, 1.), (.029, .87)], .019)
        g.seal(LIGHT, frame, center, _star(.034, .021, .004), [(.041, 1.), (.046, .95)], .006)
    for k in range(8):
        a = k*pi/4
        g.rim(GOLD, .846, .0019, .002, a+radians(7), radians(31))
        g.rim(LIGHT, .936, .0035, -.002, a+radians(14), radians(8), sides=7)
        g.rim(BRONZE, .956, .0027, -.004, a+radians(10), radians(25))
        for angle in (a+radians(10), a+radians(35)):
            g.pearl(GOLD, _polar(angle, .956, -.004), .0068, 8, 5)
    return g.export()


# Eight invented constellations. Each point is (degrees from the middle
# of its plate, radius, magnitude). Negative indices are allowed in links.
_CHART = (
    ((-11,.742,1),(-6,.779,3),(-1,.743,1),(3,.765,2),(7,.801,1),(10,.758,2)),
    ((-10,.785,2),(-4,.753,1),(0,.774,3),(4,.721,2),(9,.751,1),(11,.801,2)),
    ((-12,.775,1),(-6,.741,2),(-3,.792,1),(1,.760,3),(7,.771,1),(10,.727,2)),
    ((-10,.741,1),(-4,.771,3),(-1,.743,1),(6,.766,2),(10,.802,1)),
    ((-11,.782,2),(-7,.741,1),(-3,.728,2),(2,.786,3),(6,.740,2),(10,.764,1)),
    ((-10,.735,1),(-3,.756,3),(1,.807,2),(6,.779,1),(11,.793,2),(3,.734,1)),
    ((-10,.759,1),(-5,.796,2),(1,.780,3),(3,.749,1),(9,.736,2)),
    ((-10,.778,1),(-5,.761,2),(-1,.799,1),(4,.749,3),(10,.768,2),(1,.715,1))
)


def _sidereal():
    g = _Group('Sidereal')
    g.rim(GOLD, .684, .0038, -.024, steps=224, sides=8)
    g.rim(BRONZE, .666, .0024, -.026, steps=224)
    for k, stars in enumerate(_CHART):
        a = k*pi/4
        b = a+pi/8
        g.rim(LIGHT, .665, .0026, -.024, a+radians(7), radians(10), steps=224)
        g.rim(GOLD, .695, .0018, -.023, a+radians(6), radians(33), steps=224)
        g.rim(BRONZE, .816, .0019, -.023, a+radians(16), radians(13), steps=224)
        frame = _plane(a)
        hub = _polar(a, .683, -.024)
        g.seal(GOLD, frame, hub, _kite(.049, .037, .012), [(-.007, .95), (.006, 1.)], .008)
        g.pearl(LIGHT, _polar(a, .683, -.012), .0058, 8, 5)
        for sign in (-1, 1):
            g.pearl(GOLD, _polar(a+sign*.053, .684, -.024), .005, 8, 5)
        points = [_polar(b+radians(u), r, -.029) for u,r,size in stars]
        links = [(i,i+1) for i in range(len(stars)-1)]
        if k in (0, 2, 5):
            links.append((1,3))
        if k in (1, 4, 7):
            links.append((3,5))
        for i, j in links:
            g.wire(GOLD, [points[i], points[j]], .0014, sides=5)
        for (u, r, size), point in zip(stars, points):
            if size == 3:
                g.seal(GOLD, _plane(b+radians(u)), point, _star(.026, .018, .005),
                       [(-.003, .93), (.004, 1.)], .006)
            g.pearl(LIGHT, point, (.0, .0040, .0068, .010)[size], 8, 5)
    return g.export()


def _satellite(g, center, r, a):
    """A suspended lapis planet, traced in gold with an inclined equator."""
    g.pearl(GLASS, center, r, n=24, lat=16)
    frame = _plane(a, radians(57))
    g.rim(GOLD, 1.49*r, .0025, steps=64, frame=frame, center=center)
    g.rim(GOLD, 1.68*r, .0016, steps=64, frame=frame, center=center)
    g.rim(GOLD, r, .0024, steps=48, frame=frame, center=center)
    for fraction in (-.18, .18):
        g.rim(BRONZE, sqrt(1.-fraction**2)*r, .0016, fraction*r, steps=48,
              frame=frame, center=center)
    g.pearl(LIGHT, _at(frame, -1.68*r, 0., 0., center), .0056, 8, 5)
    g.pearl(GOLD, _at(frame, 0., 0., .99*r, center), .0055, 8, 5)
    if r > .032:
        g.rim(GOLD, 1.34*r, .0016, start=a+.3, sweep=pi*1.26, steps=64, center=center)
        g.rim(LIGHT, 1.34*r, .002, start=a+4.43, sweep=.38, steps=64, center=center)


def _track(name, angle, tilt, r, planets):
    g = _Group(name)
    frame = _plane(radians(angle), radians(tilt))
    g.rim(GOLD, r, .0025, steps=288, frame=frame)
    for k in range(6):
        g.rim(BRONZE, r-.010, .0018, start=k*pi/3+.18, sweep=.67, frame=frame)
        g.rim(LIGHT, r, .0029, start=k*pi/3+.31, sweep=.105, frame=frame)
    for k in range(24):
        a = k*pi/12
        if all(abs(sin((a-radians(u))*.5)) > .08 for u, radius, axis in planets):
            center = _at(frame, r*cos(a), r*sin(a))
            g.pearl(GOLD if k % 3 else LIGHT, center, .005 if k % 3 else .008, 8, 5)
    for u, radius, axis in planets:
        a = radians(u)
        _satellite(g, _at(frame, r*cos(a), r*sin(a)), radius, radians(axis))
    return g.export()


def meshes():
    """Build all solids. The circular opening has a clear radius of 0.63."""
    parts = _meridian() + _sidereal()
    parts += _track('Ecliptic', 22, 40, .973, [(53,.047,14), (239,.030,-22)])
    parts += _track('Boreal', 144, -43, .961, [(133,.036,-35), (317,.041,31)])
    return parts
