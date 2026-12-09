import {Handler} from "../handler.ts";
import {GNode, Graph} from "../util/graph.ts";
import Queue from "yocto-queue";
import {sum} from "../util.ts";

type Node = [presses: number, result: number, history: string];
export class H5 extends Handler {
    buttons: Button[];

    constructor(input: string[]) {
        super(input);
        const buttonIds = input[0].split(" ");
        this.buttons = buttonIds.map(id => new Button(id));
    }

    runA(input: string[]): Output {
        const reachables = this.getReachablesWithMaxPresses(3);
        return sum([...reachables]);
    }

    runB(input: string[]): Output | undefined {
        const reachables = this.getReachablesWithMaxLength4();
        return sum([...reachables]);
    }

    getReachablesWithMaxPresses(maxPresses: number): Set<number> {
        const set = new Set<number>();
        const graph = new Graph<Node>(arr => `${arr[1]}`);
        const startNode: GNode<Node> = graph.addNode([0, 0, ""])!;
        const queue = new Queue<GNode<Node>>();
        queue.enqueue(startNode);
        let lastPresses = 0;
        while (queue.size > 0) {
            const node = queue.dequeue()!;
            const [presses, result, history] = node.item;
            set.add(result);
            if (presses > lastPresses) {
                lastPresses = presses;
                console.log("Presses:", presses, "- nodes in queue:", queue.size);
            }
            if (presses >= maxPresses) {
                continue;
            }
            const newNodes: Node[] = this.buttons.map(btn => [presses + 1, btn.process(result), history + btn.toString()]);
            for (const newNode of newNodes) {
                const child = graph.addNode(newNode);
                if (child) {
                    graph.addEdge(node.id, child.id);
                    queue.enqueue(child);
                }
            }
        }

        const sortedResults = Array.from(graph.nodes.values()).toSorted((a, b) => a.item[1] - b.item[1]);
        for (const node of sortedResults) {
            console.log(node.item[1], ":", node.item[2]);
        }

        return set;
    }

    getReachablesWithMaxLength4(): Set<number> {
        const set = new Set<number>();
        const graph = new Graph<Node>(arr => `${arr[1]}`);
        const startNode: GNode<Node> = graph.addNode([0, 0, ""])!;
        const queue = new Queue<GNode<Node>>();
        queue.enqueue(startNode);
        let lastPresses = 0;
        while (queue.size > 0) {
            const node = queue.dequeue()!;
            const [presses, result, history] = node.item;
            set.add(result);
            if (presses > lastPresses) {
                lastPresses = presses;
                console.log("Presses:", presses, "- nodes in queue:", queue.size);
            }
            const newNodes: Node[] = this.buttons
                .map(btn => [presses + 1, btn.process(result), history + btn.toString()])
                .filter(([_, r, __]) => r.toString().length <= 4) as Node[];
            for (const newNode of newNodes) {
                const child = graph.addNode(newNode);
                if (child) {
                    graph.addEdge(node.id, child.id);
                    queue.enqueue(child);
                }
            }
        }

        return set;
    }
}

class Button {
    id: string;
    process: (x: number) => number;

    constructor(str: string) {
        const found = /\[(.*)]/.exec(str)?.[1];
        if (!found) {
            throw new Error(`Invalid button string: ${str}`);
        }
        this.id = found;
        if (found === "oct") {
            this.process = oct;
        }
        else if (found == "bksp") {
            this.process = bksp;
        }
        else if (found[0] == "*") {
            this.process = x => x * +found[1];
        }
        else if (found[0] == "/") {
            this.process = x => Math.floor(x / +found[1]);
        }
        else if (found.length > 2) {
            this.process = replaceFn(found[0], found.at(-1) ?? "")
        }
        else {
            this.process = amendFn(found[0]);
        }
    }

    toString() {
        return `[${this.id}]`;
    }
}

function oct(x: number): number {
    return +x.toString(8);
}

function bksp(x: number): number {
    const str = x.toString();
    if (str.length <= 1) {
        return 0;
    }
    return +str.slice(0, str.length - 1);
}

function replaceFn(a: string, b: string): (x: number) => number {
    return x => +x.toString().replaceAll(a, b);
}

function amendFn(a: string): (x: number) => number {
    return x => x == 0 ? +a : +`${x}${a}`;
}

