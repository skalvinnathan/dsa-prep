import heapq


def network_delay_time(times, n, k):
    """Dijkstra: always continue from the closest place not finished yet. Steps have different costs."""
    graph = {}                                   # node -> list of (neighbour, cost)
    for u, v, w in times:
        graph.setdefault(u, []).append((v, w))
    dist = {k: 0}                                # best known time to reach each node
    heap = [(0, k)]                              # (time so far, node): smallest time comes out first
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist.get(u, float("inf")):        # an old, worse entry: skip it
            continue
        for v, w in graph.get(u, []):
            nd = d + w
            if nd < dist.get(v, float("inf")):   # found a faster way to v
                dist[v] = nd
                heapq.heappush(heap, (nd, v))
    return max(dist.values()) if len(dist) == n else -1     # O((V + E) log V)
# --- checks ---
assert network_delay_time([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2) == 2
assert network_delay_time([[1, 2, 1]], 2, 1) == 1 and network_delay_time([[1, 2, 1]], 2, 2) == -1
assert network_delay_time([[1, 2, 10], [1, 3, 1], [3, 2, 1]], 3, 1) == 2
