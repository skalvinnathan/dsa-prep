import heapq

def dijkstra(graph, start):
    dist = {start: 0}
    pq = [(0, start)]                        # (distance, place)
    while pq:
        d, node = heapq.heappop(pq)          # closest place first
        if d > dist[node]:
            continue                         # old entry: skip
        for nxt, w in graph[node]:
            nd = d + w
            if nd < dist.get(nxt, float("inf")):
                dist[nxt] = nd               # shorter way found
                heapq.heappush(pq, (nd, nxt))
    return dist

edges = [("A", "B", 4), ("A", "C", 2), ("B", "C", 1),
         ("B", "D", 5), ("C", "D", 8), ("C", "E", 10),
         ("D", "E", 2), ("D", "F", 6), ("E", "F", 3)]
graph = {}
for a, b, w in edges:                        # roads go both ways
    graph.setdefault(a, []).append((b, w))
    graph.setdefault(b, []).append((a, w))
print(dijkstra(graph, "A"))
