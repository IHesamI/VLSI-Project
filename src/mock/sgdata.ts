import type { Cell, Wire } from "../utils/types";
import { partitionedNodes } from "./test.ts";

const nodes = [
    {
        "id": 1,
        "name": "A",
        "type": "NAND",
        "value": false,
        "wires": [
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 3,
                "toInputIndex": 0
            },
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 398,
            "y": 34
        },
        "inputs": [
            null,
            null
        ],
        "outputs": [
            "A.out"
        ],
        "nets": [
            "10"
        ]
    },
    {
        "id": 2,
        "name": "B",
        "type": "NOT",
        "value": true,
        "wires": [
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 3,
                "toInputIndex": 1
            },
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 4,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 386,
            "y": 312
        },
        "inputs": [
            null
        ],
        "outputs": [
            "B.out"
        ],
        "nets": [
            "11"
        ]
    },
    {
        "id": 3,
        "name": "C",
        "type": "NOR",
        "value": true,
        "wires": [
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 3,
                "toInputIndex": 0
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 1
            },
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 3,
                "toInputIndex": 1
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 727,
            "y": 150
        },
        "inputs": [
            "A.out",
            "B.out"
        ],
        "outputs": [
            "C.out"
        ],
        "nets": [
            "10",
            "11",
            "12"
        ]
    },
    {
        "id": 4,
        "name": "D",
        "type": "NOR",
        "value": true,
        "wires": [
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 4,
                "toInputIndex": 0
            },
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 1
            }
        ],
        "position": {
            "x": 778,
            "y": 372
        },
        "inputs": [
            "B.out",
            null
        ],
        "outputs": [
            "D.out"
        ],
        "nets": [
            "11",
            "13"
        ]
    },
    {
        "id": 5,
        "name": "E",
        "type": "NOR",
        "value": true,
        "wires": [
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 0
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 1
            },
            {
                "fromGateId": 5,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 1062,
            "y": 67
        },
        "inputs": [
            "A.out",
            "C.out"
        ],
        "outputs": [
            "E.out"
        ],
        "nets": [
            "10",
            "12",
            "14"
        ]
    },
    {
        "id": 6,
        "name": "F",
        "type": "NOR",
        "value": false,
        "wires": [
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            },
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 1
            },
            {
                "fromGateId": 6,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 1
            },
            {
                "fromGateId": 6,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 1075,
            "y": 345
        },
        "inputs": [
            "C.out",
            "D.out"
        ],
        "outputs": [
            "F.out"
        ],
        "nets": [
            "12",
            "13",
            "15"
        ]
    },
    {
        "id": 7,
        "name": "G",
        "type": "NOR",
        "value": true,
        "wires": [
            {
                "fromGateId": 6,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 1
            },
            {
                "fromGateId": 5,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 1429,
            "y": 194
        },
        "inputs": [
            "E.out",
            "F.out"
        ],
        "outputs": [
            "G.out"
        ],
        "nets": [
            "14",
            "15"
        ]
    },
    {
        "id": 8,
        "name": "H",
        "type": "NOT",
        "value": true,
        "wires": [
            {
                "fromGateId": 6,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 0
            }
        ],
        "position": {
            "x": 1426,
            "y": 375
        },
        "inputs": [
            "F.out"
        ],
        "outputs": [
            "H.out"
        ],
        "nets": [
            "15"
        ]
    }
]
export const evaluationData = [
    {
        "id": 1,
        "name": "A",
        "type": "NAND",
        "x": 398.42105263157896,
        "y": 33.796875,
        "outputValue": false
    },
    {
        "id": 2,
        "name": "B",
        "type": "NOT",
        "x": 385.7894736842106,
        "y": 311.796875,
        "outputValue": true
    },
    {
        "id": 3,
        "name": "C",
        "type": "NOR",
        "x": 726.8421052631579,
        "y": 149.796875,
        "outputValue": true
    },
    {
        "id": 4,
        "name": "D",
        "type": "NOR",
        "x": 778.421052631579,
        "y": 371.796875,
        "outputValue": true
    },
    {
        "id": 5,
        "name": "E",
        "type": "NAND",
        "x": 1061.5789473684213,
        "y": 66.796875,
        "outputValue": true
    },
    {
        "id": 6,
        "name": "F",
        "type": "NAND",
        "x": 1075.263157894737,
        "y": 344.796875,
        "outputValue": false
    },
    {
        "id": 7,
        "name": "G",
        "type": "NOR",
        "x": 1428.9473684210525,
        "y": 193.796875,
        "outputValue": true
    },
    {
        "id": 8,
        "name": "H",
        "type": "NOT",
        "x": 1425.7894736842106,
        "y": 374.796875,
        "outputValue": true
    }
]

export function getMockSG() {
    return nodes.map((item: any) => {
        return {
            id: item.id,
            name: item.name,
            wires:item.wires,
            locked: false,
            outNets: item.nets,
            partition: null,
        } as Cell;
    }) as Cell[];
}

export function getMockSG2() {
    return partitionedNodes as Cell[];
}