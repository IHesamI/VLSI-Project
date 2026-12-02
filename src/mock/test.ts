import type { Cell } from "../utils/types";

export const partitionedNodes: Cell[] = [
    {
        "id": 1,
        "name": "1",
        locked: false,
        outNets: [],
        partition: 1,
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
                "toGateId": 2,
                "toInputIndex": 0
            },
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            }
        ],

    },
    {
        "id": 2,
        "name": "2",
        locked: false,
        outNets: [],
        partition: 1,
        "wires": [
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 2,
                "toInputIndex": 1
            },
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            },
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 0
            }
        ],
    },
    {
        "id": 3,
        "name": "3",
        locked: false,
        outNets: [],
        partition: 1,
        "wires": [
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 1
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 1
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 4,
                "toInputIndex": 0
            }
        ],

    },
    {
        "id": 4,
        "name": "4",
        locked: false,
        outNets: [],
        partition: 1,
        "wires": [
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 3,
                "toInputIndex": 0
            },
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 1
            },
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 1
            }
        ],

    },
    {
        "id": 5,
        "name": "5",
        locked: false,
        outNets: [],
        partition: 2,
        "wires": [
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 0
            },
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 1
            },
            {
                "fromGateId": 5,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            }
        ],
    },
    {
        "id": 6,
        "name": "6",
        locked: false,
        outNets: [],
        partition: 2,
        "wires": [
            {
                "fromGateId": 2,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 0
            },
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 1
            },
            {
                "fromGateId": 1,
                "fromOutputIndex": 0,
                "toGateId": 6,
                "toInputIndex": 1
            },
            {
                "fromGateId": 6,
                "fromOutputIndex": 0,
                "toGateId": 5,
                "toInputIndex": 0
            }
        ],
    },
    {
        "id": 7,
        "name": "7",
        locked: false,
        outNets: [],
        partition: 2,
        "wires": [
            {
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 1
            },
            {
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 0
            },
            {
                "fromGateId": 8,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 0
            }
        ],
    },
    {
        "id": 8,
        "name": "8",
        locked: false,
        outNets: [],
        partition: 2,
        "wires": [
            {
                "fromGateId": 8,
                "fromOutputIndex": 0,
                "toGateId": 7,
                "toInputIndex": 0
            },{
                "fromGateId": 3,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 0
            },{
                "fromGateId": 4,
                "fromOutputIndex": 0,
                "toGateId": 8,
                "toInputIndex": 0
            }
        ],
    }
]