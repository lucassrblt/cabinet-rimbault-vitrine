import Document, { Head, Html, Main, NextScript } from 'next/document';

export default class Base extends Document {
  render() {
    const { corps, bien } = (this.props.__NEXT_DATA__.props.pageProps || {}) as { corps?: string; bien?: string };
    return <Html lang="fr"><Head /><body className={corps} data-bien={bien}><Main /><NextScript /></body></Html>;
  }
}
