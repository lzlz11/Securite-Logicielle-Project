#!/usr/bin/env bash
# Smoke test of the base shop + scoreboard. Usage: test/smoke.sh [base_url]
set -u
URL=${1:-http://localhost:3000}
J=$(mktemp); FAIL=0
check() { if [ "$2" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1 (got '$2', want '$3')"; FAIL=1; fi; }
code() { curl -s -o /dev/null -w '%{http_code}' -b "$J" -c "$J" "$@"; }

for p in / /products "/products?q=mug" "/products?category=Gifts" /products/1 /cart /login /register /score-board /robots.txt; do
  check "GET $p" "$(code "$URL$p")" 200
done
check "GET /orders needs login" "$(code "$URL/orders")" 302
check "unknown page" "$(code "$URL/nope")" 404
check "bad login" "$(code -d 'username=alice&password=wrong' "$URL/login")" 401
check "login alice" "$(code -d 'username=alice&password=alice2026!&next=/' "$URL/login")" 302
check "admin tools need admin" "$(code "$URL/admin/tools")" 403
check "search with a quote" "$(code "$URL/products?q=%27")" 200
code -d 'productId=5&quantity=2' "$URL/cart/add" >/dev/null
code -d 'code=welcome10' "$URL/cart/coupon" >/dev/null
check "coupon total" "$(curl -s -b "$J" "$URL/cart" | grep -o '11.70 €' | head -1)" "11.70 €"
check "checkout" "$(code -d 'note=hi' "$URL/checkout")" 302
check "own order" "$(code "$URL/orders/5")" 200
check "other's order readable (challenge 4)" "$(code "$URL/orders/2")" 200
code -d 'rating=4&comment=<b>xss</b>' "$URL/products/5/reviews" >/dev/null
check "review stored raw (challenge 8)" "$(curl -s -b "$J" "$URL/products/5" | grep -c '<b>xss</b>')" 1
code -d 'challengeId=0&flag=CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}' "$URL/score-board" >/dev/null
check "scoreboard flag 0" "$(curl -s -b "$J" "$URL/score-board" | grep -o '1 of 16 solved')" "1 of 16 solved"
check "register" "$(code -d "username=u$RANDOM&email=u$RANDOM@x.io&password=secret1" "$URL/register")" 302
rm -f "$J"; exit $FAIL
