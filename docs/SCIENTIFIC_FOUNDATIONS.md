# Scientific foundations

The sheet exposes computational intermediates, following the spreadsheet implementation of transformer inference. Our small encoder uses scaled dot-product attention, residual additions, a ReLU feed-forward layer and normalization. The independently calculated reference verifies one deterministic two-token configuration. [Spreadsheet project](https://github.com/ianand/spreadsheets-are-all-you-need) · [Vaswani et al., 2017](https://arxiv.org/abs/1706.03762)

Supervised training applies the chain rule to reduce squared error. The XOR implementation uses a small two-hidden-unit network; the scalar formula optimizer also supports reverse-mode derivatives. [Rumelhart, Hinton and Williams, 1986](https://www.nature.com/articles/323533a0)

The LIF model integrates a leaky membrane under constant current for each active update and resets at a threshold. The closed-form trajectory provides an independent test oracle. Normalized units and simplified synapses limit biological interpretation. [Gerstner et al., Neuronal Dynamics, §1.3](https://neuronaldynamics.epfl.ch/online/Ch1.S3.html)

Hebbian updates, local activity rules and bounded formula search are established mechanisms. Their combination within a mutable spreadsheet and transfer between representations are engineering experiments. Claims about emergent intelligence or open-ended primitive discovery would require evidence beyond these tasks.
