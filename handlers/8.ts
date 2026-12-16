import {Handler} from "../handler.ts";

export class H8 extends Handler {
    seed: string;
    pwStart: number;
    pwLength: number;

    constructor(input: string[]) {
        super(input);
        this.seed = input[0].slice(6);
        this.pwStart = +input[1].slice(16);
        this.pwLength = +input[2].slice(17);
    }

    get pwStringSize(): number {
        return this.pwStart + this.pwLength;
    }

    runA(input: string[]): Output {
        const pwString = this.constructPwString();
        console.log("pwString:", pwString);
        return pwString.slice(this.pwStart - 1, this.pwStringSize - 1);
    }

    runB(input: string[]): Output | undefined {
        return undefined;
    }

    private constructPwString(): string {
        let pwString = this.seed;
        for (let i = 1;
             pwString.length < this.pwStringSize;
             pwString += pwString.slice(i - 1, 2 * i - 1).split("").reverse().join(""),i++) {
            /* addition done in for declaration */
        }
        return pwString;
    }

    private constructBigPwString(): string {
        // 14142136 loops needed
        // loops needed = seed.length + sum_{n=1}^{x}(n) = seed.length + 1/2*x*(x+1)
        return "";
    }

}