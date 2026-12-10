import type { Gate, localItems, Wire } from "./types";

export const handleOnExport = (wires: Wire[], gates: Gate[]) => {
    const exportPayload:localItems = {
        wires,
        gates,
    };

    try {
        const jsonText = JSON.stringify(exportPayload);
        const blob = new Blob([jsonText], { type: 'application/json' });

        const downloadLink1 = document.createElement('a');
        downloadLink1.href = URL.createObjectURL(blob);
        downloadLink1.download = 'design.json';
        document.body.appendChild(downloadLink1);

        if (!downloadLink1.download) {
            const link = document.createElement('link');
            link.rel = 'download';
            link.href = URL.createObjectURL(blob);
            document.body.appendChild(link);
        }

        downloadLink1.click();
        downloadLink1.remove();
    } catch (error) {
        console.error("Failed to create JSON blob.", error);
    }
}