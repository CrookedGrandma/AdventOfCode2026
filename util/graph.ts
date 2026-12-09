export class Graph<TItem, TId extends string | number = string> {
    nodes: Map<TId, GNode<TItem, TId>> = new Map<TId, GNode<TItem, TId>>();
    getId: (item: TItem) => TId;

    constructor(idGetter?: (item: TItem) => TId) {
        if (!idGetter) {
            idGetter = (item: TItem) => {
                if (typeof item === "string" || Number.isFinite(item)) {
                    return item as unknown as TId;
                }
                throw new Error("Item is not a string or number and no idGetter is passed");
            }
        }
        this.getId = idGetter;
    }

    // Adds node and returns the new node. Returns undefined if node with same ID already exists.
    addNode(item: TItem): GNode<TItem, TId> | undefined {
        const id = this.getId(item);
        if (this.nodes.has(id))
            return;
        const node = new GNode(item, this.getId);
        this.nodes.set(id, node);
        return node;
    }

    addEdge(from: TId, to: TId) {
        const f = this.nodes.get(from);
        if (!f)
            throw Error(`Could not find 'from' node ${from}`);
        const t = this.nodes.get(to);
        if (!t)
            throw Error(`Could not find 'to' node ${to}`);

        f.addChild(t);
        t.addParent(f);
    }

    removeEdge(from: TId, to: TId) {
        const f = this.nodes.get(from);
        if (!f)
            throw Error(`Could not find 'from' node ${from}`);
        const t = this.nodes.get(to);
        if (!t)
            throw Error(`Could not find 'to' node ${to}`);

        f.removeChild(t);
        t.removeParent(f);
    }
}

export class GNode<TItem, TId extends string | number = string> {
    id: TId;
    item: TItem
    parents: GNode<TItem, TId>[] = [];
    children: GNode<TItem, TId>[] = [];

    constructor(item: TItem, idGetter: (item: TItem) => TId) {
        this.id = idGetter(item);
        this.item = item;
    }

    hasChild(id: TId): boolean {
        return this.children.some(c => c.id === id);
    }

    hasParent(id: TId): boolean {
        return this.parents.some(c => c.id === id);
    }

    addChild(child: GNode<TItem, TId>) {
        if (!this.hasChild(child.id))
            this.children.push(child);
    }

    addParent(parent: GNode<TItem, TId>) {
        if (!this.hasParent(parent.id))
            this.parents.push(parent);
    }

    removeChild(child: GNode<TItem, TId>) {
        if (this.hasChild(child.id))
            this.children.splice(this.children.indexOf(child), 1);
    }

    removeParent(parent: GNode<TItem, TId>) {
        if (this.hasParent(parent.id))
            this.parents.splice(this.parents.indexOf(parent), 1);
    }
}
