# Formula language

An expression optionally starts with =. Names are case-insensitive. Literals use decimal or scientific notation. References are A1 through ZZ999 with positive row numbers. Operators are unary minus, multiplication and division, then addition and subtraction. Binary operators associate left; parentheses override precedence. Function arguments are comma-separated expressions. Strings, object access, user-defined functions and loops are outside the grammar.

| Signature | Result |
|---|---|
| ADD, SUB, MUL, DIV(a,b) | Scalar arithmetic |
| NEG, SQRT, SIN, TANH, SIGMOID, RELU(a) | Scalar unary operation |
| GT(a,b) | 1 for strictly greater, otherwise 0 |
| IF(c,a,b) | a if c is nonzero, otherwise b. Arguments evaluate eagerly. |
| VEC(x,...) | One or more scalar components |
| AT(a,i) | Zero-based component or matrix row |
| DOT(a,b) | Equal-length vector inner product |
| MATMUL(a,b) | Rectangular matrix product with matching inner dimensions |
| SOFTMAX(v) | Max-shifted normalized exponential vector |
| PREVIOUS(A1) | A1's last committed output |

Examples include `=TANH(A1*B1+C1)`, `=0.8*PREVIOUS(B1)+0.2*A1` and `=AT(SOFTMAX(VEC(2,1)),0)`. Supply a literal matrix as a constant, e.g. [[1,2],[3,4]]. Nonfinite results, invalid dimensions, out-of-bounds indexing and unknown calls abort the tick. The compiler exposes ast, refs and delayed. Reverse AD supports scalar arithmetic, tanh, sigmoid, sine and ReLU with zero derivative at zero.
