# Per-seed measurements

Sample standard deviation uses four degrees of freedom. The fixed connectome in the development campaign begins with zero synapses. The fixed arm of the Hebbian experiment begins with three.

| Campaign | Variant | Metric | Seeds 1–5 | Mean | Sample SD |
|---|---|---|---|---:|---:|
| smoke | untrained | accuracy | 0.5, 0.5, 0.5, 0.5, 0.5 | 0.5 | 0 |
| smoke | sgd | accuracy | 1, 1, 0.75, 1, 1 | 0.95 | 0.1118 |
| smoke | random | testMse | 1.5315, 3.9778e-32, 1.2514, 1.5014, 0 | 0.85688 | 0.78974 |
| smoke | evolution | testMse | 4.8634e-32, 0, 0, 0, 5.8043e-32 | 2.1335e-32 | 2.9403e-32 |
| smoke | plastic | spikes | 446, 453, 465, 476, 486 | 465.2 | 16.331 |
| smoke | fixed | spikes | 445, 449, 465, 476, 486 | 464.2 | 17.427 |
| mechanisms | linear | testMse | 3.6386e-05, 7.7142e-05, 4.0593e-05, 4.0172e-05, 0.00010343 | 5.9544e-05 | 2.9606e-05 |
| mechanisms | pulse | testMse | 0.088724, 0.051998, 0.04251, 0.053531, 0.041585 | 0.055669 | 0.01925 |
| mechanisms | hybrid | testMse | 0.047982, 0.073142, 0.070106, 0.065433, 0.075578 | 0.066448 | 0.010995 |
| mechanisms | reactive | reward | -1, -5, -14, -30, -55 | -21 | 22.034 |
| mechanisms | planning | reward | -1, -18, -14, -71, -55 | -31.8 | 29.71 |
| mechanisms | fixed | spikes | 26, 28, 29, 33, 37 | 30.6 | 4.3932 |
| mechanisms | development | spikes | 53, 55, 53, 69, 61 | 58.2 | 6.8702 |
