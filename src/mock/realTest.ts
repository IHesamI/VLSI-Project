import type { Gate, Wire } from "../utils/types"

export const realTest: {
    nodes: Gate[],
    wires: Wire[],
} = {
    "nodes": [
        {
            "id": 1,
            "type": "NAND",
            "area": 3,
            "wires": [
                {
                    "fromGateId": 1,
                    "fromOutputIndex": 0,
                    "toGateId": 5,
                    "toInputIndex": 0
                },
                {
                    "fromGateId": 1,
                    "fromOutputIndex": 0,
                    "toGateId": 3,
                    "toInputIndex": 0
                }
            ],
            "name": "A",
            "locked": false,
            "outNets": [
                "10"
            ],
            "partition": null
        },
        {
            "id": 2,
            "type": "NOT",
            "area": 1,
            "wires": [
                {
                    "fromGateId": 2,
                    "fromOutputIndex": 0,
                    "toGateId": 4,
                    "toInputIndex": 1
                },
                {
                    "fromGateId": 2,
                    "fromOutputIndex": 0,
                    "toGateId": 3,
                    "toInputIndex": 1
                }
            ],
            "name": "B",
            "locked": false,
            "outNets": [
                "11"
            ],
            "partition": null
        },
        {
            "id": 3,
            "type": "NOR",
            "area": 3,
            "wires": [
                {
                    "fromGateId": 3,
                    "fromOutputIndex": 0,
                    "toGateId": 5,
                    "toInputIndex": 1
                },
                {
                    "fromGateId": 3,
                    "fromOutputIndex": 0,
                    "toGateId": 6,
                    "toInputIndex": 0
                },
                {
                    "fromGateId": 2,
                    "fromOutputIndex": 0,
                    "toGateId": 3,
                    "toInputIndex": 1
                },
                {
                    "fromGateId": 1,
                    "fromOutputIndex": 0,
                    "toGateId": 3,
                    "toInputIndex": 0
                }
            ],
            "name": "C",
            "locked": false,
            "outNets": [
                "10",
                "11",
                "12"
            ],
            "partition": null
        },
        {
            "id": 4,
            "type": "NOR",
            "area": 3,
            "wires": [
                {
                    "fromGateId": 4,
                    "fromOutputIndex": 0,
                    "toGateId": 6,
                    "toInputIndex": 1
                },
                {
                    "fromGateId": 2,
                    "fromOutputIndex": 0,
                    "toGateId": 4,
                    "toInputIndex": 1
                }
            ],
            "name": "D",
            "locked": false,
            "outNets": [
                "11",
                "13"
            ],
            "partition": null
        },
        {
            "id": 5,
            "type": "NAND",
            "area": 3,
            "wires": [
                {
                    "fromGateId": 5,
                    "fromOutputIndex": 0,
                    "toGateId": 7,
                    "toInputIndex": 0
                },
                {
                    "fromGateId": 3,
                    "fromOutputIndex": 0,
                    "toGateId": 5,
                    "toInputIndex": 1
                },
                {
                    "fromGateId": 1,
                    "fromOutputIndex": 0,
                    "toGateId": 5,
                    "toInputIndex": 0
                }
            ],
            "name": "E",
            "locked": false,
            "outNets": [
                "10",
                "12",
                "14"
            ],
            "partition": null
        },
        {
            "id": 6,
            "type": "NAND",
            "area": 3,
            "wires": [
                {
                    "fromGateId": 6,
                    "fromOutputIndex": 0,
                    "toGateId": 8,
                    "toInputIndex": 0
                },
                {
                    "fromGateId": 6,
                    "fromOutputIndex": 0,
                    "toGateId": 7,
                    "toInputIndex": 1
                },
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
                }
            ],
            "name": "F",
            "locked": false,
            "outNets": [
                "12",
                "13",
                "15"
            ],
            "partition": null
        },
        {
            "id": 7,
            "type": "NOR",
            "area": 3,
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
            "name": "G",
            "locked": false,
            "outNets": [
                "14",
                "15"
            ],
            "partition": null
        },
        {
            "id": 8,
            "type": "NOT",
            "area": 1,
            "wires": [
                {
                    "fromGateId": 6,
                    "fromOutputIndex": 0,
                    "toGateId": 8,
                    "toInputIndex": 0
                }
            ],
            "name": "H",
            "locked": false,
            "outNets": [
                "15"
            ],
            "partition": null
        }
    ],
    "wires": [
        {
            "fromGateId": 6,
            "fromOutputIndex": 0,
            "toGateId": 8,
            "toInputIndex": 0
        },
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
        },
        {
            "fromGateId": 3,
            "fromOutputIndex": 0,
            "toGateId": 5,
            "toInputIndex": 1
        },
        {
            "fromGateId": 3,
            "fromOutputIndex": 0,
            "toGateId": 6,
            "toInputIndex": 0
        },
        {
            "fromGateId": 1,
            "fromOutputIndex": 0,
            "toGateId": 5,
            "toInputIndex": 0
        },
        {
            "fromGateId": 4,
            "fromOutputIndex": 0,
            "toGateId": 6,
            "toInputIndex": 1
        },
        {
            "fromGateId": 2,
            "fromOutputIndex": 0,
            "toGateId": 4,
            "toInputIndex": 1
        },
        {
            "fromGateId": 2,
            "fromOutputIndex": 0,
            "toGateId": 3,
            "toInputIndex": 1
        },
        {
            "fromGateId": 1,
            "fromOutputIndex": 0,
            "toGateId": 3,
            "toInputIndex": 0
        }
    ]
}