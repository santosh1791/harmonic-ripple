// Mathematics for collisions: Circle to Line Segment
function lineCircleCollision(x1, y1, x2, y2, cx, cy, r) {
  // First check distance from points to circle
  const dist1 = Math.hypot(cx - x1, cy - y1);
  const dist2 = Math.hypot(cx - x2, cy - y2);

  // If either point is inside the circle, they intersect
  if (dist1 <= r || dist2 <= r) return true;

  // Length of the line
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len === 0) return false;

  // Dot product to find closest point on line
  const dot = ( ((cx - x1) * (x2 - x1)) + ((cy - y1) * (y2 - y1)) ) / (len * len);

  // If closest point is outside the segment, no collision
  if (dot < 0 || dot > 1) return false;

  // Closest point coordinates
  const closestX = x1 + (dot * (x2 - x1));
  const closestY = y1 + (dot * (y2 - y1));

  // Distance from closest point to circle center
  const dist = Math.hypot(cx - closestX, cy - closestY);

  if (dist <= r) {
    return { x: closestX, y: closestY }; // Intersects here
  }
  return false;
}
