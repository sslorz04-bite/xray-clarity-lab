declare module 'cornerstone-core' {
    export interface Image {
        imageId: string;
        minPixelValue: number;
        maxPixelValue: number;
        slope: number;
        intercept: number;
        windowCenter: number;
        windowWidth: number;
        getPixelData: () => number[];
        rows: number;
        columns: number;
        height: number;
        width: number;
        color: boolean;
        columnPixelSpacing: number;
        rowPixelSpacing: number;
        sizeInBytes: number;
    }

    export function getImage(imageId: string): Image;
    export function loadAndCacheImage(imageId: string): Promise<Image>;
    export function enable(element: HTMLElement): void;
    export function displayImage(element: HTMLElement, image: Image): void;
}

declare module 'cornerstone-wado-image-loader' {
    export const external: {
        cornerstone: any;
        dicomParser: any;
    };
    export const wadouri: {
        fileManager: {
            add(file: File): string;
        };
    };
}

declare module 'cornerstone-tools';
declare module 'hammerjs';
