// Card: [heading, text, visual?]. Question: [question, [right, wrong, wrong], why].
const RANKS=[
{id:'pawn',n:'Pawn',sub:'Know what you are buying',quest:['Close your first trade','Buy a company with a stop price set, then close the trade. Win or lose, both count.'],les:[
{id:'p1',n:'What a share is',c:[
['A slice of a real business','A share is part ownership of a company. If a company has 1,000 shares and you hold 10, you own 1% of it, including 1% of whatever it earns from now on.','own'],
['Two ways it pays you','The share price can rise, and some companies also pay out cash, called a dividend. Add both together and you have your total return.'],
['Price follows expectations','Today’s price already contains what people expect. So a company can report good profits and still fall, because buyers had hoped for great ones. What moves a price is the surprise.']],
q:[['A company reports record profit and the share price drops. What is the most likely reason?',['Investors had expected even more','The exchange made an error','Record profit always lowers the price'],'The price had already risen on high hopes. The news fell short of them.'],
['You own 50 of a company’s 10,000 shares. How much of it is yours?',['0.5%','5%','50%'],'50 ÷ 10,000 = 0.005, or half of one percent.'],
['A share goes from $40 to $42 and pays a $1 dividend. What is your total return?',['7.5%','5%','2.5%'],'You gained $2 in price and $1 in cash. $3 ÷ $40 = 7.5%.']]},
{id:'p2',n:'Placing an order',c:[
['Every price is really two prices','The bid is the most a buyer will pay right now. The ask is the least a seller will take. The gap between them is the spread, and you pay it each time you go in and out.','book'],
['Market or limit','A market order fills right away at the best price on offer. A limit order fills only at your price or better, and may never fill. In thinly traded stocks, use limits.'],
['Stop orders','A stop sits below your purchase. If the price falls to it, your shares are sold. It is your exit, decided while you are calm. If the price jumps past the stop overnight, you get the next price available, which can be worse.']],
q:[['You must not pay more than $50. Which order do you use?',['A limit order at $50','A market order','A stop order at $50'],'A limit sets the worst price you will accept.'],
['The bid is $19.90 and the ask is $20.10. You buy and immediately sell at market. What happens?',['You lose about 20 cents a share','You break even','You gain about 20 cents a share'],'You bought at the ask and sold at the bid. The spread is a cost.'],
['Your stop is at $45. Bad news hits overnight and the stock opens at $41. Where do you sell?',['Around $41','Exactly $45','You cannot sell'],'A standard stop becomes a market order. A gap can carry you past it.']]},
{id:'p3',n:'The opponent to beat',c:[
['The index is the benchmark','An index fund buys every company in a market at once for a tiny fee. Over 15-year spans, roughly nine in ten actively managed US large-company funds have done worse than the S&P 500, according to S&P’s SPIVA reports.'],
['Time does the heavy lifting','Gains earn gains. Move the sliders and watch how much of the final amount is growth, and how much a small yearly fee takes away.','compound'],
['What that means for you','For most people, a low-cost index fund is a sensible core, with a small slice set aside for learning to pick stocks. In this game, the S&P 500 fund (SPY) is always on the board, and your results are always shown next to it.']],
q:[['You made 8% this year picking stocks. The index made 12%. How did you do?',['You trailed the simple alternative','You beat the market','It cannot be judged'],'A gain still falls short if a no-effort option did better.'],
['Why does a 1% yearly fee matter so much over 30 years?',['It also removes the growth that money would have earned','It is charged all at once at the end','Fees rise every year by law'],'Compounding works on costs as well as gains.'],
['What is the main strength of an index fund?',['Wide ownership at a very low cost','It cannot fall in value','It always beats every stock'],'Index funds do fall in bad markets. Their edge is breadth and low cost.']]}]},
{id:'knight',n:'Knight',sub:'Read what the chart is saying',quest:['Ride with the trend','Close 2 trades that you opened while the stock was above a rising 50-day average.'],les:[
{id:'k1',n:'Candles',c:[
['One candle, one day','The thick body runs from the opening price to the close. The thin wicks reach to the day’s high and low. Move the sliders to build your own.','candle'],
['Read the struggle','A long body means one side controlled the day. A long lower wick means sellers pushed the price down and buyers pushed it back up. A tiny body means neither side won.'],
['One candle is only a hint','Candle shapes by themselves predict very little. They become useful at a place that matters, such as a trend average or an old low, and when volume agrees.']],
q:[['A candle has a tiny body and a long lower wick. What happened that day?',['Sellers pushed down, then buyers recovered it','The price rose all day','Nobody traded'],'The wick marks prices that were reached and then rejected.'],
['What do the two ends of the body show?',['The open and the close','The high and the low','The bid and the ask'],'The wicks show the high and low.'],
['You spot a famous “bullish” candle in the middle of nowhere. What is it worth?',['Very little without context','A strong buy signal','A promise of a rally'],'Location, trend and volume matter more than the shape.']]},
{id:'k2',n:'Trends and averages',c:[
['The staircase','An uptrend makes higher highs and higher lows. A downtrend makes lower highs and lower lows. If you have to squint to see it, there may be no trend.','trend'],
['Moving averages smooth the noise','The 50-day average is the mean of the last 50 closes. Price above a rising 50-day average is a simple, widely used test for an uptrend. It reacts late, by design.'],
['Why bother with trend?','Stocks that have led over the past 6 to 12 months have tended to keep leading for a while. It is called momentum, one of the most studied effects in finance. It is a tendency, and it has suffered sudden, brutal reversals.']],
q:[['Which of these describes an uptrend?',['Higher highs and higher lows','Any day the price rises','A price above $100'],'A trend is a sequence of swings. One good day is not a trend.'],
['The price is above its 50-day average, but the average is falling. What do you conclude?',['The uptrend is not confirmed yet','It is a strong uptrend','The stock must fall'],'Our test needs both: price above the average, and the average rising.'],
['What is the price you pay for using moving averages?',['They react after the move has begun','They only work on cheap stocks','They change past prices'],'They are built from past prices, so they always lag.']]},
{id:'k3',n:'Support, resistance, volume',c:[
['Floors and ceilings','Support is a price area where buyers have stepped in before. Resistance is where sellers have. Treat them as zones a few percent wide, never as exact lines.','range'],
['Ceilings can become floors','When price breaks above resistance and holds, that area often acts as support. People who missed the move are waiting there to buy.'],
['Volume shows conviction','Volume is the number of shares traded. A breakout on heavy volume has many buyers behind it. A breakout on thin volume is easier to undo.']],
q:[['A stock breaks above a three-month ceiling on volume well below average. What should you think?',['Be suspicious, few buyers took part','It is stronger because it is quiet','Volume never matters'],'Low participation makes a failed breakout more likely.'],
['Where do you draw support?',['As a zone where buyers returned several times','At one exact price','Always at the 52-week low'],'Markets are messy. Zones fit reality better.'],
['A stock clears $60 resistance, then drifts back to $60 and bounces. What happened?',['Old resistance acted as support','The breakout failed','The stock split'],'This retest is a classic sign of a healthy breakout.']]}]},
{id:'bishop',n:'Bishop',sub:'Protect the treasury',quest:['Five disciplined trades','Close 5 trades in a row that each had a stop and risked 2% of your account or less.'],les:[
{id:'b1',n:'Position size',c:[
['Losses are steeper than they look','Lose 10% and you need 11% to recover. Lose 50% and you need 100%. Keeping losses small is the whole game.','recover'],
['The 1% rule','Decide the most you will lose if you are wrong, commonly 1% of your account and at most 2%. Then let that decide how many shares you buy.'],
['The formula','Shares = money at risk ÷ (entry price − stop price). A wider stop means fewer shares. The risk stays the same.','size']],
q:[['Your account is $10,000 and you risk 1%. Entry is $50 and the stop is $46. How many shares?',['25','200','100'],'$100 at risk ÷ $4 per share = 25 shares.'],
['Your account falls 50%. What gain gets you back to even?',['100%','50%','75%'],'$10,000 to $5,000 needs a doubling to return.'],
['Your chart calls for a wider stop. What do you change?',['Buy fewer shares','Risk more money','Skip the stop'],'Fewer shares keep the dollar risk constant.']]},
{id:'b2',n:'Where the stop goes',c:[
['Put it where your idea is wrong','If you bought because the price was holding above a low, the stop belongs a little below that low. Reaching it says your reason has gone.','stop'],
['Give it room to breathe','Average true range, or ATR, is how far a stock usually moves in a day. A stop closer than one ATR gets hit by ordinary noise. About two ATRs is a common starting point.'],
['One direction only','You may raise a stop to lock in gains. Never lower it to avoid taking a loss. That is how a small planned loss becomes a large unplanned one.']],
q:[['A stock moves $2 on a typical day. You set a stop 50 cents below your entry. What is the problem?',['Normal movement will probably trigger it','It risks too much money','Stops must be round numbers'],'The stop sits inside the daily noise.'],
['The price is nearing your stop. What is the disciplined move?',['Leave it and accept the planned loss','Lower it a little','Double the position'],'The loss was already budgeted.'],
['The trade is up nicely. What can you do with the stop?',['Raise it under a recent low','Lower it for safety','Nothing, stops cannot move'],'This is called trailing the stop.']]},
{id:'b3',n:'How an edge adds up',c:[
['Count in R','R is the amount you risked. Risk $100 and make $200, and you gained 2R. Hit your stop and you lost 1R. It makes every trade comparable.'],
['You can be wrong most of the time','Expectancy = (win rate × average win) − (loss rate × average loss). Try a 40% win rate with 2R winners.','expect'],
['Good trades can lose','Over a handful of trades, luck rules. That is why Kings and Candles scores your process and never hands out experience points for profit. Judge an edge over dozens of trades.']],
q:[['You win 40% of trades. Winners make 2R and losers cost 1R. What is the expectancy per trade?',['+0.2R','−0.2R','Zero'],'0.4 × 2 − 0.6 × 1 = +0.2R.'],
['A trader wins 80% of the time but each loss is five times the size of a win. What happens over time?',['They lose money','They make money','They break even'],'0.8 × 1 − 0.2 × 5 = −0.2 per trade.'],
['You followed every rule and lost. What was it?',['A good trade with a bad outcome','A bad trade','Proof the plan is broken'],'One result says almost nothing about the quality of the decision.']]}]},
{id:'rook',n:'Rook',sub:'Judge the business behind the price',quest:['Build four towers','Hold 4 companies at the same time, with none above 25% of your account.'],les:[
{id:'r1',n:'Three statements',c:[
['Income, balance sheet, cash flow','The income statement shows sales and profit over a period. The balance sheet shows what is owned and owed on one day. The cash flow statement shows money that truly came in and went out.'],
['Follow one $100 sale','Costs come out at each step. What is left at the end is net profit, and its share of sales is the net margin.','income'],
['Check profit against cash','Profit includes estimates and can be flattered. If profit keeps rising while cash from operations does not, ask why. Customers may not be paying.']],
q:[['Profit rises three years in a row while operating cash flow shrinks. What is that?',['A warning to investigate','A sign of strength','Normal for every company'],'Profit that never becomes cash is a classic red flag.'],
['Where do you find how much debt a company has?',['The balance sheet','The income statement','The price chart'],'Debt is something owed at a point in time.'],
['Sales are $200 million and net profit is $20 million. What is the net margin?',['10%','20%','40%'],'20 ÷ 200 = 10%.']]},
{id:'r2',n:'What is it worth?',c:[
['The P/E ratio','Price ÷ earnings per share. A P/E of 20 means you pay $20 for each $1 of yearly profit. Higher means buyers expect more growth.','pe'],
['Cheap can be a trap','A low P/E may be a bargain or a business in decline. Compare with similar companies and with its own history, then ask what the market is worried about.'],
['Leave a margin of safety','Any estimate of value is uncertain. Benjamin Graham’s answer was to buy only well below your estimate, so that you can be partly wrong and still be fine.']],
q:[['A share costs $60 and earns $3 a year. What is the P/E?',['20','3','180'],'60 ÷ 3 = 20.'],
['An airline has a P/E of 9, thin margins and heavy debt. What is the best view?',['It may be cheap for good reason','It is a certain bargain','It is expensive'],'A low multiple often reflects real risk.'],
['Why insist on a margin of safety?',['Your estimate could be wrong','It guarantees a profit','It lowers the P/E of the market'],'It is room for error.']]},
{id:'r3',n:'Quality and spreading bets',c:[
['Look for a moat','A moat is what keeps competitors away: a trusted brand, high switching costs, a network of users, or the lowest costs. Without one, high profits attract rivals until they vanish.'],
['Check the debt','Debt magnifies good years and bad. Debt-to-equity above about 2 deserves a hard look, although banks and utilities are judged differently.'],
['Do not own the same bet five times','Five technology stocks tend to fall together. Spread holdings across sectors and no single surprise can sink you. Diversifying does not remove the risk of the whole market falling.','spread']],
q:[['Which is the clearest example of a moat?',['Customers find it costly and painful to switch away','The share price doubled last year','The company has a new logo'],'Switching costs let a company keep customers and prices.'],
['You own five software companies. How diversified are you?',['Not very, they share the same risks','Fully, five is plenty','Completely safe from loss'],'Count the risks, not just the names.'],
['What can diversification not protect you from?',['A fall in the whole market','Trouble at one company','Trouble in one sector'],'In a crash most stocks fall together. That is what cash and position size are for.']]}]},
{id:'queen',n:'Queen',sub:'Command four strategies',quest:['Play by the book','Close 3 trades that met every rule of their strategy on entry, using at least 2 different strategies.'],les:[
{id:'s1',n:'Trend pullback',c:[
['Buy the pause, not the peak','In an uptrend, wait for the price to dip to its 20-day average, then buy when buyers return.','pullback'],
['The plan','Entry: above a rising 50-day average, dipped near the 20-day, then an up day. Stop: below the dip or two ATRs. Target: at least 2R, or trail the stop under each new low.'],
['When it fails','In the late stage of a long trend, and when the whole market turns. If the dip slices through the 50-day average, the idea is over.']],
q:[['What comes first in this strategy?',['An uptrend','A low P/E','A news story'],'Without a trend there is nothing to pull back within.'],
['Why wait for an up day after the dip?',['It shows buyers have returned','It gives a lower price','It removes all risk'],'A falling price can keep falling. You give up a little price for evidence.'],
['Where does the stop belong?',['Below the low of the dip','At the recent high','Nowhere, trends recover'],'Below the dip, the pattern of higher lows is broken.']]},
{id:'s2',n:'Breakout',c:[
['A ceiling gives way','A stock moves sideways, then closes above its recent high on heavy volume. New buyers are in control.','breakout'],
['The plan','Entry: a close above the 20-day high, volume at least 1.3 times average, close near the top of the day’s range. Stop: back inside the old range. Target: 2R or more.'],
['When it fails','Often. Many breakouts fall straight back. The strategy lives on keeping those losses small and letting the few large winners run. Do not chase one that is already far above the ceiling.']],
q:[['Which breakout has the best odds?',['A strong close on heavy volume','A brief poke above on thin volume','One already 20% past the ceiling'],'A strong close and real volume show commitment.'],
['The breakout falls back into its old range and hits your stop. What now?',['Take the loss, it is part of the plan','Buy more at the lower price','Remove the stop and wait'],'Failed breakouts are a normal cost of this strategy.'],
['What pays for all the small losses?',['A few large winners','A very high win rate','Dividends'],'So cutting winners early ruins the strategy.']]},
{id:'s3',n:'Oversold bounce',c:[
['The rubber band','In a healthy long-term trend, a sharp drop often snaps part of the way back. RSI compares recent gains with recent losses on a 0 to 100 scale. Low means heavy selling.','bounce'],
['The plan','Entry: still above the 100-day average, with a 14-day RSI under 40. Many traders demand 30 in weak markets. Stop: two ATRs. Target: closer than usual, near the 20-day average, and leave within days or weeks.'],
['When it fails','Cheap can get cheaper. In a downtrend RSI may stay low for weeks. That is why the long-term trend filter matters, and why averaging down without a stop is dangerous.']],
q:[['RSI is 25 and the stock is far below a falling 100-day average. What do you do?',['Leave it alone','Buy, it is oversold','Buy twice the usual size'],'The long-term trend is down, so the setup is missing.'],
['What does a low RSI tell you?',['Recent losses have outweighed gains','The company is undervalued','The price must rise tomorrow'],'It measures recent price movement and says nothing about value.'],
['How does the exit differ from a trend trade?',['You take the bounce and leave sooner','You hold for years','You never use a stop'],'You are trading a snap back, not a long trend.']]},
{id:'s4',n:'Quality at a fair price',c:[
['Own good businesses for years','Look for growing sales, healthy margins, modest debt and a reasonable price. Then give it time.','value'],
['The plan','Entry: P/E of 18 or less, revenue growing at least 5%, and total liabilities no more than twice equity. Banks always fail that last test, because deposits count as liabilities. Keep the position small enough to sit through a fall. Exit when the business gets worse or the price becomes absurd.'],
['When it fails','Value can lag the market for many years. Your risk is being wrong about the business, so write down why you own it and check that reason every quarter.']],
q:[['The price falls 12% but the business is as strong as ever. What does this strategy suggest?',['Recheck your reasons and usually hold','Sell at once because the price fell','Borrow money to buy more'],'For a long-term owner, a lower price alone is not a reason to sell.'],
['What is a good reason to sell?',['The reason you bought is no longer true','The price has been flat for a week','A friend sold theirs'],'Track the reason, not the daily price.'],
['What does this strategy ask of you most?',['Patience','Fast reactions','Constant trading'],'The payoff usually takes years.']]}]},
{id:'king',n:'King',sub:'Rule yourself, then the market',quest:['Win the Crown Tournament','Survive 90 stormy days: close 5 or more trades, average 75+ on process, and never fall 10% below your peak.'],les:[
{id:'g1',n:'Your own worst enemy',c:[
['Four traps','Loss aversion: holding losers because selling makes it real. Fear of missing out: buying after a huge run. Revenge trading: betting big to win it back. Overconfidence: a lucky streak taken for skill.','traps'],
['Trading more, earning less','In a study of 66,465 US households from 1991 to 1996, Brad Barber and Terrance Odean found the most active traders earned 11.4% a year while the market returned 17.9%.'],
['Build rails','Decide entry, stop and size before you buy. Stop for the day after two or three losses. Write one line on how you felt. Rules made in calm moments protect you in heated ones.']],
q:[['You just took two losses and want to triple the next trade. What is this?',['Revenge trading','Position sizing','Diversification'],'Walk away. The market owes you nothing.'],
['You sell winners quickly and hold losers for months. Which habit is this?',['Loss aversion at work','Trend following','Good risk control'],'It is so common that researchers named it the disposition effect.'],
['What did the Barber and Odean study suggest?',['Heavy trading hurt returns','More trades meant more profit','Skill rises with trade count'],'Costs and poor timing ate the returns.']]},
{id:'g2',n:'When the market turns',c:[
['Most stocks follow the tide','Falls of 10% or more are a regular part of investing, and falls of 20% or more, called bear markets, come along every several years. Even excellent companies usually drop with them.','tide'],
['Cash is a position','When the index is below a falling 50-day average, buying setups fail more often. Trade smaller, trade less, or wait. You do not have to play every day.'],
['Two horizons, two answers','A trader steps aside when the trend breaks. A long-term index investor usually keeps buying on schedule, because the best days often sit right next to the worst. Know which one you are with each dollar.']],
q:[['The index is below its falling 50-day average. What does a careful swing trader do?',['Trade smaller or wait in cash','Buy every dip at full size','Borrow to recover losses'],'A poor tide makes good setups fail.'],
['Why do long-term investors rarely sell everything in a crash?',['The strongest days often come near the weakest','Selling is not allowed','Prices never fall further'],'Missing a few sharp recoveries can do lasting damage.'],
['What does cash give you in a falling market?',['Safety and the ability to buy later','A guaranteed profit','Higher volume'],'Optionality is worth something.']]},
{id:'g3',n:'Before you use real money',c:[
['Write the plan','Which strategy, which stocks, how much risk per trade, when you exit, and the loss that makes you stop and review. If it does not fit on one page, it is too complicated.'],
['Know the hidden costs','Spreads, fees, and taxes: in many countries, short-term gains are taxed more than long-term ones. Avoid margin, options and leveraged funds until you can explain exactly how they can hurt you.'],
['Winners in hindsight','The companies here are large because they did well. In the past, nobody could know which ones would. So strategies look better on this list than they would have on a list chosen back then. This is called survivorship bias.'],
['The honest odds','A study of Brazilian futures day traders by Chague, De-Losso and Giovannetti found that 97% of those who lasted more than 300 days lost money. Practise on live prices first, start small, keep emergency savings apart, and only risk what you can afford to lose.','checklist']],
q:[['Which money should never go into trading?',['Your emergency savings','Money you can afford to lose','A small learning budget'],'Being forced to sell at a bad time is the costliest mistake.'],
['You do well in Kings and Candles. What is the sensible next step?',['Practise on live prices, then start small','Put in your life savings','Quit your job to day trade'],'Pretend orders always fill at the closing price and cost you no sleep. Real ones do neither.'],
['Someone promises 5% a week, guaranteed. What is it?',['Almost certainly a fraud','A great strategy','A normal return'],'Guaranteed high returns are a hallmark of fraud.']]}]}];
const ALL=RANKS.flatMap(r=>r.les);
const BOOK={pullback:{m:'Trend up, short dip, buyers return',stop:'Below the dip, about 2 ATR',exit:'2R or more, or trail under new lows',bad:'The market is falling, or the dip breaks the 50-day average',hold:'2 to 8 weeks'},
breakout:{m:'Sideways range gives way on heavy volume',stop:'Back inside the old range',exit:'2R or more; let big winners run',bad:'Volume is thin or price is already far past the ceiling',hold:'2 to 12 weeks'},
bounce:{m:'Sharp drop inside a long-term uptrend',stop:'2 ATR, no averaging down',exit:'Near the 20-day average',bad:'The long-term trend is down',hold:'Days to 2 weeks'},
value:{m:'Sound business at a reasonable price',stop:'Wide stop, small position; review the business',exit:'The reason you bought is gone',bad:'A low P/E hides shrinking sales or heavy debt',hold:'Years'},
index:{m:'Own everything, cheaply, for the long run',stop:'None needed; only use money you will not need soon',exit:'When you need the money',bad:'You need the cash within a few years',hold:'5 years or more'}};
const GLOSS=[['Ask','The lowest price a seller will accept now.'],['ATR','Average true range: how far a stock typically moves in a day.'],['Bear market','A fall of 20% or more from a high.'],['Bid','The highest price a buyer will pay now.'],['Debt-to-equity','What a company owes divided by what its owners hold. This game counts all liabilities, not only loans.'],['Dividend','Cash a company pays to shareholders.'],['Drawdown','How far an account has fallen from its peak.'],['EPS','Earnings per share: yearly profit divided by shares.'],['Ex-dividend date','You must own the share before this day to get the dividend.'],['Expectancy','Average result per trade, counting wins and losses.'],['Gap','A jump between one day’s close and the next open.'],['Limit order','Fills at your price or better, or not at all.'],['Liquidity','How easily you can trade without moving the price.'],['Moat','A lasting advantage that keeps rivals away.'],['Moving average','The mean closing price over a number of days.'],['P/E','Price divided by yearly earnings per share.'],['R','The amount risked on a trade, used as a unit.'],['Resistance','An area where sellers have appeared before.'],['RSI','A 0 to 100 gauge of recent gains against losses.'],['Spread','The gap between bid and ask.'],['Stop order','Sells once the price falls to a level you set.'],['Stock split','One share becomes several, each worth less. Your total value does not change.'],['Support','An area where buyers have appeared before.'],['Survivorship bias','Judging the past by looking only at the winners.'],['Volume','The number of shares traded.']];
