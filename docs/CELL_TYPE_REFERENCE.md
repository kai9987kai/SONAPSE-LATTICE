# Cell reference

| Type | Input | Output and state |
|---|---|---|
| constant | value parameter | Scalar, vector or matrix |
| formula | Formula expression | Evaluated value |
| neuron | Scalar formula plus incoming weighted previous outputs | tanh(gain × input + bias) |
| lif | Scalar formula plus incoming weighted previous outputs | Binary spike, stored membrane voltage and refractory countdown |
| graft | Dense vector formula and matching weight vector | Scalar inner product |
| nested | Formula and declared child input constant/output cell | Child result and complete child snapshot |
| event | Scheduled numeric payloads | Sum at this tick, zero when idle |

Cell id, label and type identify a cell. The compiler provides current and previous-state dependencies. Parameter learning updates the actual constant or weight stored in the model. Coordinate changes require explicit rewiring. Graph positions are visual only. No cell loads external code.
