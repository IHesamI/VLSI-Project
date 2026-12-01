import type { Cell } from "../utils/types";

const nodes =[
    {
        "id": 1,
        "name": "A",
        "type": "AND",
        "value": false,
        "position": {
            "x": 327,
            "y": 61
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
        "position": {
            "x": 298,
            "y": 269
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
        "type": "XOR",
        "value": true,
        "position": {
            "x": 684,
            "y": 143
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
        "type": "XOR",
        "value": true,
        "position": {
            "x": 677,
            "y": 383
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
        "type": "AND",
        "value": false,
        "position": {
            "x": 992,
            "y": 47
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
        "type": "AND",
        "value": true,
        "position": {
            "x": 1091,
            "y": 234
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
        "type": "XOR",
        "value": true,
        "position": {
            "x": 1457,
            "y": 61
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
        "value": false,
        "position": {
            "x": 1464,
            "y": 370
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
export const evaluationData =[
    {
        "id": 1,
        "name": "A",
        "type": "AND",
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
        "type": "XOR",
        "x": 726.8421052631579,
        "y": 149.796875,
        "outputValue": true
    },
    {
        "id": 4,
        "name": "D",
        "type": "XOR",
        "x": 778.421052631579,
        "y": 371.796875,
        "outputValue": true
    },
    {
        "id": 5,
        "name": "E",
        "type": "XOR",
        "x": 1061.5789473684213,
        "y": 66.796875,
        "outputValue": true
    },
    {
        "id": 6,
        "name": "F",
        "type": "XOR",
        "x": 1075.263157894737,
        "y": 344.796875,
        "outputValue": false
    },
    {
        "id": 7,
        "name": "G",
        "type": "XOR",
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

export function getMockSG(){
        return nodes.map((item: any) => {
        return {
            id:item.id,
            name: item.name,
            locked: false,
            outNets: item.nets,
            partition: null,
        } as Cell;
    }) as Cell[];
}